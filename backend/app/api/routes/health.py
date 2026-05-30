from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.medicine import Medicine
from app.models.vitals import Vitals
from app.models.chat import Message
from app.models.user import User

router = APIRouter()


# ═══════════════════════════════════════════════════════════════════
# MEDICINES
# ═══════════════════════════════════════════════════════════════════

class MedicineCreate(BaseModel):
    name:   str
    dosage: str
    time:   str


def _med(m: Medicine) -> dict:
    return {
        "id":     m.id,
        "name":   m.name,
        "dosage": m.dosage,
        "time":   m.time,
        "taken":  bool(m.taken),   # BUG 5 FIX: sqlite returns 0/1 — cast to bool
    }


@router.get("/medicines")
def list_medicines(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return [_med(m) for m in db.query(Medicine).filter(Medicine.user_id == current_user.id).all()]


@router.post("/medicines")
def add_medicine(req: MedicineCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not req.name.strip():
        raise HTTPException(422, "Medicine name is required")
    m = Medicine(user_id=current_user.id, name=req.name.strip(), dosage=req.dosage.strip(), time=req.time.strip())
    db.add(m)
    db.commit()
    db.refresh(m)
    return _med(m)


@router.patch("/medicines/{med_id}/taken")
def mark_taken(med_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    m = db.query(Medicine).filter(Medicine.id == med_id, Medicine.user_id == current_user.id).first()
    if not m:
        raise HTTPException(404, "Medicine not found")
    m.taken = True
    db.commit()
    return _med(m)


@router.delete("/medicines/{med_id}")
def delete_medicine(med_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    m = db.query(Medicine).filter(Medicine.id == med_id, Medicine.user_id == current_user.id).first()
    if not m:
        raise HTTPException(404, "Medicine not found")
    db.delete(m)
    db.commit()
    return {"status": "deleted"}


@router.post("/medicines/reset")
def reset_taken(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(Medicine).filter(Medicine.user_id == current_user.id).update({"taken": False})
    db.commit()
    return {"status": "reset"}


# ═══════════════════════════════════════════════════════════════════
# VITALS
# ═══════════════════════════════════════════════════════════════════

class VitalsCreate(BaseModel):
    heart_rate:   Optional[float] = None
    systolic:     Optional[float] = None
    diastolic:    Optional[float] = None
    spo2:         Optional[float] = None
    weight:       Optional[float] = None
    height:       Optional[float] = None
    sleep_hours:  Optional[float] = None
    stress_level: Optional[str]   = None


def _bmi(weight, height):
    if weight and height and height > 0:
        h_m = height / 100
        return round(weight / (h_m * h_m), 1)
    return None


def _vitals(v: Vitals) -> dict:
    bp = f"{int(v.systolic)}/{int(v.diastolic)}" if v.systolic and v.diastolic else None
    return {
        "id":           v.id,
        "heart_rate":   v.heart_rate,
        "systolic":     v.systolic,
        "diastolic":    v.diastolic,
        "bp":           bp,
        "spo2":         v.spo2,
        "weight":       v.weight,
        "height":       v.height,
        "bmi":          _bmi(v.weight, v.height),
        "sleep_hours":  v.sleep_hours,
        "stress_level": v.stress_level,
        "recorded_at":  v.recorded_at.isoformat() if v.recorded_at else None,
    }


@router.get("/vitals")
def get_vitals(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    v = db.query(Vitals).filter(Vitals.user_id == current_user.id).order_by(Vitals.recorded_at.desc()).first()
    return _vitals(v) if v else None


@router.post("/vitals")
def save_vitals(req: VitalsCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    v = Vitals(user_id=current_user.id, **req.dict())
    db.add(v)
    db.commit()
    db.refresh(v)
    return _vitals(v)


# ═══════════════════════════════════════════════════════════════════
# HEALTH SCORE
# ═══════════════════════════════════════════════════════════════════

@router.get("/score")
def health_score(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """0-100 score: vitals (60) + medicine adherence (20) + chat activity (20)"""
    total = 0
    breakdown = {"vitals": 0, "medicines": 0, "activity": 0}

    # ── Vitals (60 pts) ──────────────────────────────────────────
    v = db.query(Vitals).filter(Vitals.user_id == current_user.id).order_by(Vitals.recorded_at.desc()).first()
    if v:
        pts, count = 0, 0

        if v.heart_rate:
            count += 1
            pts += 10 if 60 <= v.heart_rate <= 100 else 6 if 50 <= v.heart_rate <= 110 else 2

        if v.spo2:
            count += 1
            pts += 10 if v.spo2 >= 95 else 6 if v.spo2 >= 90 else 1

        if v.systolic and v.diastolic:
            count += 1
            if 90 <= v.systolic <= 120 and 60 <= v.diastolic <= 80:
                pts += 10
            elif v.systolic <= 140 and v.diastolic <= 90:
                pts += 6
            else:
                pts += 2

        bmi = _bmi(v.weight, v.height)
        if bmi:
            count += 1
            pts += 10 if 18.5 <= bmi <= 24.9 else 6 if 17 <= bmi <= 27 else 2

        if v.sleep_hours:
            count += 1
            pts += 10 if 7 <= v.sleep_hours <= 9 else 6 if 6 <= v.sleep_hours <= 10 else 2

        if v.stress_level:
            count += 1
            pts += 10 if v.stress_level == "Low" else 6 if v.stress_level == "Moderate" else 2

        if count:
            breakdown["vitals"] = min(60, round((pts / (count * 10)) * 60))

    # ── Medicine adherence (20 pts) ──────────────────────────────
    total_meds = db.query(Medicine).filter(Medicine.user_id == current_user.id).count()
    taken_meds = db.query(Medicine).filter(Medicine.user_id == current_user.id, Medicine.taken == True).count()
    if total_meds > 0:
        breakdown["medicines"] = round((taken_meds / total_meds) * 20)
    else:
        breakdown["medicines"] = 10  # neutral when no meds

    # ── Chat activity (20 pts) ───────────────────────────────────
    msg_count = db.query(Message).filter(Message.user_id == current_user.id, Message.role == "user").count()
    breakdown["activity"] = min(20, msg_count * 2)

    score = sum(breakdown.values())

    if score >= 80:
        rating, color = "Excellent", "#2d6a4f"
    elif score >= 60:
        rating, color = "Good",      "#40916c"
    elif score >= 40:
        rating, color = "Fair",      "#c9933a"
    else:
        rating, color = "Needs attention", "#c1121f"

    return {
        "score":      score,
        "rating":     rating,
        "color":      color,
        "breakdown":  breakdown,
        "has_vitals": v is not None,
    }