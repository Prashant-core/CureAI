from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import auth, chat, health, image

app = FastAPI(title="CureAI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,   prefix="/api/auth",   tags=["Auth"])
app.include_router(chat.router,   prefix="/api/chat",   tags=["Chat"])
app.include_router(health.router, prefix="/api/health", tags=["Health"])
app.include_router(image.router,  prefix="/api/image",  tags=["Image"])


@app.get("/")
def root():
    return {"status": "CureAI v2 running"}