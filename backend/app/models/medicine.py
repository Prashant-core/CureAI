from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Medicine(Base):
    __tablename__ = "medicines"
    id      = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name    = Column(String,  nullable=False)
    dosage  = Column(String,  nullable=False)
    time    = Column(String,  nullable=False)
    taken   = Column(Boolean, default=False)
    user    = relationship("User", back_populates="medicines")
