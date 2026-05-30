import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

import uvicorn
from app.core.database import Base, engine

import app.models.user
import app.models.chat
import app.models.medicine
import app.models.vitals   # NEW — creates vitals table

Base.metadata.create_all(bind=engine)

print("CureAI v2 Backend Running!")
print("API:  http://localhost:8000")
print("Docs: http://localhost:8000/docs")

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)