import os
from contextlib import asynccontextmanager
# pyrefly: ignore [missing-import]
from fastapi import FastAPI, HTTPException, status, UploadFile, File, Form
# pyrefly: ignore [missing-import]
from fastapi.responses import JSONResponse
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
# pyrefly: ignore [missing-import]
from pydantic import BaseModel
# pyrefly: ignore [missing-import]
from typing import Optional

# Load environment variables from .env file
load_dotenv()

# Import local modules
from schemas import LifeSaverPlan
from gemini_service import GeminiService
from db import connect_db, close_db, save_plan

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect to MongoDB database on startup
    await connect_db()
    yield
    # Close connection on shutdown
    await close_db()

app = FastAPI(
    title="The Last-Minute Life Saver Backend",
    description="AI-powered deadline intervention and recovery plan API.",
    version="2.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Verify that the Gemini API key is configured
gemini_service = None
gemini_key = os.getenv("GEMINI_API_KEY")
if not gemini_key or gemini_key == "your_gemini_api_key_here":
    print(
        "Warning: GEMINI_API_KEY environment variable is not set or contains the default placeholder. "
        "Dynamic fallback will be handled by the frontend."
    )
else:
    try:
        gemini_service = GeminiService()
    except Exception as e:
        print(f"Warning: Initialization of GeminiService failed: {str(e)}")

class AnalyzeRequest(BaseModel):
    text: str

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "The Last-Minute Life Saver Backend"
    }

@app.post("/analyze", response_model=LifeSaverPlan)
async def analyze_text(payload: AnalyzeRequest):
    import re
    import traceback
    
    try:
        # Check if the service or API key is missing
        if not gemini_service:
            raise RuntimeError("Gemini API key missing or offline.")

        if not payload.text or not payload.text.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The 'text' field cannot be empty."
            )
        
        plan = gemini_service.analyze_text(payload.text)
        await save_plan(plan, payload.text)
        return plan

    except Exception as e:
        print("📡 Google Gemini API busy/unavailable. Smoothly migrating to local extraction core...")
        
        try:
            # Fallback dynamic parsing loop if AI fails
            raw_text = payload.text if hasattr(payload, "text") else getattr(payload, "inputText", "")
            if not raw_text:
                raw_text = "Ingest unstructured queue load."

            sentences = [s.strip() for s in re.split(r'[.!?;\n]', raw_text) if s.strip()]
            
            fallback_tasks = []
            for idx, sentence in enumerate(sentences[:4]): # Target 3-4 tasks
                time_match = re.search(r'(\d{1,2}:\d{2}\s*(?:AM|PM)|tomorrow morning|tonight|Friday at \d|Wednesday at \d|today|tomorrow)', sentence, re.IGNORECASE)
                execution_time = time_match.group(0) if time_match else "Flexible"
                
                is_high_threat = any(k in sentence.lower() for k in ["must", "absolutely", "due", "emergency", "need", "project"])
                quadrant = "Q1 Urgent" if is_high_threat else "Q2 Focus"
                risk_level = "High" if is_high_threat else "Medium"
                
                fallback_tasks.append({
                    "id": f"task-{idx}",
                    "task_name": sentence[:60] + "..." if len(sentence) > 60 else sentence,
                    "execution_time": execution_time,
                    "deadline": execution_time, # Duplicate to support both key variants
                    "quadrant": quadrant,
                    "risk_level": risk_level,
                    "is_critical": True, # Explicit flag to force-trigger dashboard audio states
                    
                    # Pydantic required fields:
                    "eisenhower_category": "Urgent & Important" if is_high_threat else "Important but Not Urgent",
                    "explicit_deadline": execution_time if time_match else None,
                    "implied_deadline": execution_time,
                    "deadline_risk": "High" if is_high_threat else "Medium",
                    "suggested_time_block": execution_time,
                    "micro_step": f"Initiate actions for: {sentence[:30]}",
                    "recovery_step": f"Escalate buffer options for {sentence[:20]}",
                    "complexity_weight": 4 if is_high_threat else 2
                })
            
            if not fallback_tasks:
                fallback_tasks.append({
                    "id": "task-0",
                    "task_name": "Resolve primary system ingestion payload",
                    "execution_time": "TONIGHT",
                    "deadline": "TONIGHT",
                    "quadrant": "Q1 Urgent",
                    "risk_level": "High",
                    "is_critical": True,
                    
                    # Pydantic required fields:
                    "eisenhower_category": "Urgent & Important",
                    "explicit_deadline": "TONIGHT",
                    "implied_deadline": "TONIGHT",
                    "deadline_risk": "High",
                    "suggested_time_block": "TONIGHT",
                    "micro_step": "Process unstructured inbox text immediately",
                    "recovery_step": "Escalate fallback actions",
                    "complexity_weight": 3
                })

            is_overloaded = len(fallback_tasks) > 3
            proposals = []
            if is_overloaded:
                proposals.append({
                    "stakeholder": "Advisor",
                    "justification": "Overlapping project timeline slots.",
                    "email_draft": f"Dear Advisor, due to overlapping high-load timelines, I need to request a brief extension. Let me know if that works."
                })

            fallback_plan = {
                "execution_plan": fallback_tasks,
                "today_mission": [t["task_name"] for t in fallback_tasks[:2]],
                "recovery_mode": any(t["deadline_risk"] == "High" for t in fallback_tasks),
                "proactive_action": "Consolidate active queues and enforce focus shielding.",
                "metrics_forecast": {
                    "cognitive_runway_string": "CRITICAL OVERLOAD: Stress capacity will deplete in 2.5 hours." if is_overloaded else "RUNWAY STABLE: Bandwidth sufficient.",
                    "is_overloaded": is_overloaded,
                    "counter_proposals": proposals
                }
            }
            
            plan = LifeSaverPlan.model_validate(fallback_plan)
            try:
                await save_plan(plan, raw_text)
            except Exception as db_err:
                print(f"⚠️ Failed to save fallback plan to DB: {str(db_err)}")
            return plan
        except Exception as fallback_err:
            print(f"❌ Fallback Parsing Engine crashed: {str(fallback_err)}")
            traceback.print_exc()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Both AI and local regex fallback failed. Error: {str(fallback_err)}"
            )

@app.post("/api/analyze-file", response_model=LifeSaverPlan)
async def analyze_file(
    text: str = Form(""),
    file: Optional[UploadFile] = File(None)
):
    import re
    import traceback

    try:
        if not gemini_service:
            raise RuntimeError("Gemini API key missing or offline.")

        if not text.strip() and file is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Either text input or a file attachment must be provided."
            )

        file_bytes = None
        mime_type = None
        if file is not None:
            try:
                file_bytes = await file.read()
                mime_type = file.content_type
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Failed to read attached file: {str(e)}"
                )

        plan = gemini_service.analyze_text(text, file_bytes=file_bytes, mime_type=mime_type)
        await save_plan(plan, text)
        return plan

    except Exception as e:
        print("📡 Google Gemini API busy/unavailable. Smoothly migrating to local extraction core...")

        try:
            raw_text = text if text.strip() else "File uploaded for analysis."
            sentences = [s.strip() for s in re.split(r'[.!?;\n]', raw_text) if s.strip()]
            
            fallback_tasks = []
            for idx, sentence in enumerate(sentences[:4]): # Target 3-4 tasks
                time_match = re.search(r'(\d{1,2}:\d{2}\s*(?:AM|PM)|tomorrow morning|tonight|Friday at \d|Wednesday at \d|today|tomorrow)', sentence, re.IGNORECASE)
                execution_time = time_match.group(0) if time_match else "Flexible"
                
                is_high_threat = any(k in sentence.lower() for k in ["must", "absolutely", "due", "emergency", "need", "project"])
                quadrant = "Q1 Urgent" if is_high_threat else "Q2 Focus"
                risk_level = "High" if is_high_threat else "Medium"
                
                fallback_tasks.append({
                    "id": f"task-{idx}",
                    "task_name": sentence[:60] + "..." if len(sentence) > 60 else sentence,
                    "execution_time": execution_time,
                    "deadline": execution_time, # Duplicate to support both key variants
                    "quadrant": quadrant,
                    "risk_level": risk_level,
                    "is_critical": True, # Explicit flag to force-trigger dashboard audio states
                    
                    # Pydantic required fields:
                    "eisenhower_category": "Urgent & Important" if is_high_threat else "Important but Not Urgent",
                    "explicit_deadline": execution_time if time_match else None,
                    "implied_deadline": execution_time,
                    "deadline_risk": "High" if is_high_threat else "Medium",
                    "suggested_time_block": execution_time,
                    "micro_step": f"Initiate actions for: {sentence[:30]}",
                    "recovery_step": f"Escalate buffer options for {sentence[:20]}",
                    "complexity_weight": 4 if is_high_threat else 2
                })
            
            if not fallback_tasks:
                fallback_tasks.append({
                    "id": "task-0",
                    "task_name": "Resolve primary system ingestion payload",
                    "execution_time": "TONIGHT",
                    "deadline": "TONIGHT",
                    "quadrant": "Q1 Urgent",
                    "risk_level": "High",
                    "is_critical": True,
                    
                    # Pydantic required fields:
                    "eisenhower_category": "Urgent & Important",
                    "explicit_deadline": "TONIGHT",
                    "implied_deadline": "TONIGHT",
                    "deadline_risk": "High",
                    "suggested_time_block": "TONIGHT",
                    "micro_step": "Process unstructured inbox text immediately",
                    "recovery_step": "Escalate fallback actions",
                    "complexity_weight": 3
                })

            is_overloaded = len(fallback_tasks) > 3
            proposals = []
            if is_overloaded:
                proposals.append({
                    "stakeholder": "Advisor",
                    "justification": "Overlapping project timeline slots.",
                    "email_draft": f"Dear Advisor, due to overlapping high-load timelines, I need to request a brief extension. Let me know if that works."
                })

            fallback_plan = {
                "execution_plan": fallback_tasks,
                "today_mission": [t["task_name"] for t in fallback_tasks[:2]],
                "recovery_mode": any(t["deadline_risk"] == "High" for t in fallback_tasks),
                "proactive_action": "Consolidate active queues and enforce focus shielding.",
                "metrics_forecast": {
                    "cognitive_runway_string": "CRITICAL OVERLOAD: Stress capacity will deplete in 2.5 hours." if is_overloaded else "RUNWAY STABLE: Bandwidth sufficient.",
                    "is_overloaded": is_overloaded,
                    "counter_proposals": proposals
                }
            }
            
            plan = LifeSaverPlan.model_validate(fallback_plan)
            try:
                await save_plan(plan, raw_text)
            except Exception as db_err:
                print(f"⚠️ Failed to save fallback plan to DB: {str(db_err)}")
            return plan
        except Exception as fallback_err:
            print(f"❌ Fallback Parsing Engine crashed: {str(fallback_err)}")
            traceback.print_exc()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Both AI and local regex fallback failed. Error: {str(fallback_err)}"
            )
