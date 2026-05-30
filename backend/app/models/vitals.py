from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class Vitals(Base):
    __tablename__ = "vitals"

    id           = Column(Integer, primary_key=True, index=True)
    user_id      = Column(Integer, ForeignKey("users.id"), nullable=False)
    heart_rate   = Column(Float,  nullable=True)
    systolic     = Column(Float,  nullable=True)
    diastolic    = Column(Float,  nullable=True)
    spo2         = Column(Float,  nullable=True)
    weight       = Column(Float,  nullable=True)
    height       = Column(Float,  nullable=True)
    sleep_hours  = Column(Float,  nullable=True)
    stress_level = Column(String, nullable=True)
    recorded_at  = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="vitals")