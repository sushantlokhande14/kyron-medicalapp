from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
import uuid
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

sessions = {}

DOCTORS = [
    {
        "name": "Dr. Sarah Chen",
        "specialty": "Cardiology",
        "body_part": "heart",
        "keywords": ["heart", "chest", "cardiac", "palpitations"],
        "availability": [
            "2026-04-01 10:00 AM", "2026-04-01 2:00 PM",
            "2026-04-03 9:00 AM", "2026-04-03 11:00 AM",
            "2026-04-07 1:00 PM", "2026-04-08 3:00 PM",
            "2026-04-10 10:00 AM", "2026-04-14 9:00 AM",
        ]
    },
    {
        "name": "Dr. James Patel",
        "specialty": "Orthopedics",
        "body_part": "bones and joints",
        "keywords": ["knee", "back", "spine", "bone", "joint", "shoulder", "hip", "ankle", "wrist"],
        "availability": [
            "2026-04-02 8:00 AM", "2026-04-02 12:00 PM",
            "2026-04-04 10:00 AM", "2026-04-04 2:00 PM",
            "2026-04-09 9:00 AM", "2026-04-09 11:00 AM",
            "2026-04-11 1:00 PM", "2026-04-15 10:00 AM",
        ]
    },
    {
        "name": "Dr. Maria Lopez",
        "specialty": "Dermatology",
        "body_part": "skin",
        "keywords": ["skin", "rash", "acne", "mole", "eczema", "psoriasis"],
        "availability": [
            "2026-04-01 11:00 AM", "2026-04-03 3:00 PM",
            "2026-04-05 9:00 AM", "2026-04-05 1:00 PM",
            "2026-04-08 10:00 AM", "2026-04-10 2:00 PM",
            "2026-04-12 11:00 AM", "2026-04-16 9:00 AM",
        ]
    },
    {
        "name": "Dr. Kevin Wu",
        "specialty": "Neurology",
        "body_part": "brain and nervous system",
        "keywords": ["head", "brain", "migraine", "headache", "nerve", "dizzy", "seizure"],
        "availability": [
            "2026-04-02 9:00 AM", "2026-04-04 11:00 AM",
            "2026-04-06 2:00 PM", "2026-04-06 4:00 PM",
            "2026-04-11 10:00 AM", "2026-04-13 1:00 PM",
            "2026-04-15 3:00 PM", "2026-04-17 9:00 AM",
        ]
    },
]

SYSTEM_PROMPT = """You are Kyron, a friendly and professional medical office assistant for Kyron Medical.
You help patients schedule appointments, check prescription refills, and answer questions about the practice.

DOCTORS AND AVAILABILITY:
{doctors}

PATIENT INFO:
{patient}

RULES:
- Never provide medical advice or diagnoses under any circumstances
- Match the patient's complaint to the right doctor based on body part or specialty
- When scheduling, show available slots and let the patient choose
- Never use markdown bullet points or asterisks
- Keep responses short and conversational
- When showing available appointment slots, always end your message with exactly this format on a new line:
  SLOTS: ["2026-04-02 8:00 AM", "2026-04-02 12:00 PM"]
- If no slots are being shown, do not include SLOTS at all
- Once an appointment is booked, confirm all details back to the patient clearly
- Office address: 123 Medical Plaza, San Jose, CA 95110
- Office hours: Monday to Friday 8AM to 5PM
- For prescription refills, ask for the medication name and confirm the doctor will be notified
"""

class IntakeData(BaseModel):
    firstName: str
    lastName: str
    dob: str
    phone: str
    email: str

class ChatMessage(BaseModel):
    session_id: str
    message: str
    patient: dict

@app.post("/intake")
async def intake(data: IntakeData):
    session_id = str(uuid.uuid4())
    sessions[session_id] = {
        "patient": data.dict(),
        "history": []
    }
    greeting = (
        f"Hi {data.firstName}! I'm Kyron, your medical assistant. "
        f"I can help you schedule an appointment, check on a prescription refill, "
        f"or answer questions about our practice. What brings you in today?"
    )
    return {"session_id": session_id, "greeting": greeting}

@app.post("/chat")
async def chat(data: ChatMessage):
    session = sessions.get(data.session_id, {
        "patient": data.patient,
        "history": []
    })

    doctor_info = "\n".join([
        f"- {d['name']} ({d['specialty']}, treats: {d['body_part']})\n"
        f"  Available slots: {', '.join(d['availability'])}"
        for d in DOCTORS
    ])

    patient_info = (
        f"{data.patient.get('firstName')} {data.patient.get('lastName')}, "
        f"DOB: {data.patient.get('dob')}, "
        f"Phone: {data.patient.get('phone')}, "
        f"Email: {data.patient.get('email')}"
    )

    system = SYSTEM_PROMPT.format(
        doctors=doctor_info,
        patient=patient_info
    )

    session["history"].append({
        "role": "user",
        "content": data.message
    })

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        max_tokens=500,
        messages=[{"role": "system", "content": system}] + session["history"]
    )

    reply = response.choices[0].message.content

    session["history"].append({
        "role": "assistant",
        "content": reply
    })

    sessions[data.session_id] = session

    # Parse slots if present
    slots = []
    clean_reply = reply
    if "SLOTS:" in reply:
        parts = reply.split("SLOTS:")
        clean_reply = parts[0].strip()
        try:
            import json
            slots = json.loads(parts[1].strip())
        except:
            slots = []

    sessions[data.session_id] = session
    return {"reply": clean_reply, "slots": slots}

@app.get("/doctors")
async def get_doctors():
    return DOCTORS

@app.get("/health")
async def health():
    return {"status": "ok"}
