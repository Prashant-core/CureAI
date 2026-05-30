# CureAI — AI Health Assistant

## Stack
Python 3.13 · FastAPI · Groq AI (free) · React · SQLite

---

## SETUP STEPS

### Step 1 — Get free Groq API key
1. Go to https://console.groq.com
2. Sign up free with Google
3. Click API Keys > Create API Key > Copy it

### Step 2 — Add your key
Open backend/.env and replace:
  GROQ_API_KEY=paste_your_groq_key_here
with your real key.

### Step 3 — Run backend
Open terminal in VS Code:
  cd E:\cureai_v3\backend
  python -m venv venv
  venv\Scripts\activate
  pip install -r requirements.txt
  python run.py

### Step 4 — Run frontend (new terminal)
  cd E:\cureai_v3\frontend
  npm install
  npm run dev

### Step 5 — Open in Chrome
  http://localhost:5173

---

## API used
- Chat:  llama-3.3-70b-versatile  (free, very smart)
- Image: llama-4-scout-17b (free, vision capable)
