from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token, get_current_user
from app.models.user import User

router = APIRouter()


# ── schemas ───────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class UpdateProfileRequest(BaseModel):
    name:         Optional[str] = None
    email:        Optional[str] = None
    old_password: Optional[str] = None
    new_password: Optional[str] = None


# ── helpers ───────────────────────────────────────────────────────

def _user_out(user: User, token: str = None):
    d = {"id": user.id, "name": user.name, "email": user.email}
    if token:
        d["token"] = token
    return d


# ── routes ────────────────────────────────────────────────────────

@router.post("/signup")
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    name = req.name.strip()
    email = req.email.lower().strip()
    password = req.password[:50]

    if len(name) < 2:
        raise HTTPException(422, "Name must be at least 2 characters")
    if "@" not in email or "." not in email:
        raise HTTPException(422, "Please enter a valid email address")
    if len(req.password) < 6:
        raise HTTPException(422, "Password must be at least 6 characters")

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(400, "This email is already registered. Please sign in.")

    user = User(name=name, email=email, password=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": str(user.id), "name": user.name})
    return _user_out(user, token)


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    if not req.email or not req.password:
        raise HTTPException(422, "Please enter your email and password")

    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user:
        raise HTTPException(401, "No account found with this email. Please sign up first.")
    if not verify_password(req.password[:50], user.password):
        raise HTTPException(401, "Incorrect password. Please try again.")

    token = create_access_token({"sub": str(user.id), "name": user.name})
    return _user_out(user, token)


@router.get("/me")
def me(current_user: User = Depends(get_current_user)):
    return _user_out(current_user)


@router.patch("/profile")
def update_profile(
    req: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if req.name is not None:
        name = req.name.strip()
        if len(name) < 2:
            raise HTTPException(422, "Name must be at least 2 characters")
        current_user.name = name

    if req.email is not None:
        email = req.email.lower().strip()
        if "@" not in email:
            raise HTTPException(422, "Please enter a valid email")
        existing = db.query(User).filter(User.email == email).first()
        if existing and existing.id != current_user.id:
            raise HTTPException(400, "This email is already in use")
        current_user.email = email

    if req.new_password is not None:
        if not req.old_password:
            raise HTTPException(422, "Please enter your current password")
        if not verify_password(req.old_password[:50], current_user.password):
            raise HTTPException(401, "Current password is incorrect")
        if len(req.new_password) < 6:
            raise HTTPException(422, "New password must be at least 6 characters")
        current_user.password = hash_password(req.new_password[:50])

    db.commit()
    db.refresh(current_user)
    token = create_access_token({"sub": str(current_user.id), "name": current_user.name})
    return _user_out(current_user, token)