from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional

from groq import Groq
from app.core.database import get_db
from app.core.config import settings
from app.core.security import get_current_user
from app.models.chat import Message
from app.models.user import User

router = APIRouter()

SYSTEM_PROMPT = """You are CureAI, a warm and knowledgeable personal health assistant for Indian users.

Rules you must ALWAYS follow:
1. Begin your reply with exactly one tag: [SEV:LOW], [SEV:MOD], or [SEV:HIGH]
   - LOW  = minor issue, manage at home
   - MOD  = worth monitoring, consider seeing a doctor soon
   - HIGH = seek medical attention promptly
2. Give medicine names as: Generic name (Brand name) e.g. Paracetamol (Crocin / Dolo)
3. Be warm, concise, empathetic. No fluff.
4. End every reply with exactly one relevant follow-up question.
5. Never make a definitive diagnosis. Always recommend a doctor for serious symptoms.
6. No emoji in responses."""


class SendRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = []


@router.post("/send")
def send_message(
    req: SendRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = Groq(api_key=settings.GROQ_API_KEY)

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for h in (req.history or [])[-10:]:
        role = "assistant" if h.get("role") in ("ai", "assistant") else "user"
        messages.append({"role": role, "content": str(h.get("content", ""))})
    messages.append({"role": "user", "content": req.message})

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages,
        max_tokens=700,
        temperature=0.7,
    )

    # BUG 6 FIX: do NOT strip unicode — Hindi replies must survive
    reply = response.choices[0].message.content.strip()

    # Extract severity tag
    severity = None
    for tag in ("[SEV:HIGH]", "[SEV:MOD]", "[SEV:LOW]"):
        if tag in reply:
            severity = tag[5:-1]   # "HIGH" | "MOD" | "LOW"
            reply = reply.replace(tag, "").strip()
            break

    # Persist to DB
    db.add(Message(user_id=current_user.id, role="user",      content=req.message,  severity=None))
    db.add(Message(user_id=current_user.id, role="assistant", content=reply,         severity=severity))
    db.commit()

    return {"reply": reply, "severity": severity}


@router.get("/history")
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    msgs = (
        db.query(Message)
        .filter(Message.user_id == current_user.id)
        .order_by(Message.created_at)
        .all()
    )
    return [
        {
            "role":     m.role,
            "content":  m.content,
            "severity": m.severity,
            "time":     m.created_at.strftime("%I:%M %p") if m.created_at else "",
        }
        for m in msgs
    ]


@router.delete("/history")
def clear_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(Message).filter(Message.user_id == current_user.id).delete()
    db.commit()
    return {"status": "cleared"}