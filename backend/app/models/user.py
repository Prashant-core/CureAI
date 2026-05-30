from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String,  nullable=False)
    email      = Column(String,  unique=True, index=True, nullable=False)
    password   = Column(String,  nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    messages  = relationship("Message",  back_populates="user")
    medicines = relationship("Medicine", back_populates="user")
    vitals    = relationship("Vitals",   back_populates="user")