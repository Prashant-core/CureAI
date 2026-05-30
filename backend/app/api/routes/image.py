import base64, json
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from groq import Groq
from app.core.config import settings
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter()


@router.post("/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "Please upload a valid image file (JPG, PNG, etc.)")

    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(413, "Image too large. Please upload an image under 10 MB.")

    b64 = base64.b64encode(data).decode("utf-8")
    client = Groq(api_key=settings.GROQ_API_KEY)

    response = client.chat.completions.create(
        model="meta-llama/llama-4-scout-17b-16e-instruct",
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:{file.content_type};base64,{b64}"},
                },
                {
                    "type": "text",
                    "text": (
                        "You are a medical image analysis AI. Carefully analyze this image "
                        "and respond in valid JSON only (no markdown, no backticks):\n"
                        '{"observation":"describe what you see","possible_conditions":["list","of","conditions"],'
                        '"severity":"Low|Moderate|High","recommendations":["actionable","advice"],'
                        '"see_doctor_if":["warning","signs"]}'
                    ),
                },
            ],
        }],
        max_tokens=700,
    )

    raw = response.choices[0].message.content.strip()
    # Strip any accidental markdown fences
    raw = raw.replace("```json", "").replace("```", "").strip()

    try:
        return json.loads(raw)
    except Exception:
        return {
            "observation":        raw,
            "possible_conditions": [],
            "severity":           "Unknown",
            "recommendations":    ["Please consult a qualified doctor"],
            "see_doctor_if":      [],
        }