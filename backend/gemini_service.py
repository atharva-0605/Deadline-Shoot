import os
# pyrefly: ignore [missing-import]
from google import genai
# pyrefly: ignore [missing-import]
from google.genai import types
# pyrefly: ignore [missing-import]
from typing import Optional
# pyrefly: ignore [missing-import]
from schemas import LifeSaverPlan, TaskEvaluation, MetricsForecast, CounterProposal

SYSTEM_INSTRUCTION = (
    "You are the core intelligence engine of \"The Last-Minute Life Saver\", "
    "an AI-powered productivity companion designed to prevent users from missing "
    "important deadlines and commitments.\n\n"
    "Your job is to convert chaotic, unstructured text or media files (such as blurry photos "
    "of whiteboards, syllabus documents, emails, bills, meeting notes, or personal to-dos) "
    "into a highly structured execution and recovery plan.\n\n"
    "Analyze the user's text and/or file attachments using these principles:\n"
    "1. Identify explicit deadlines and infer implied deadlines from dependencies.\n"
    "2. Prioritize tasks using urgency and importance (Eisenhower matrix quadrants).\n"
    "3. Detect deadline risk for each task.\n"
    "4. Estimate complexity weights (1 to 5, where 1 is trivial and 5 requires extreme focus/effort) for each deliverable.\n"
    "5. Suggest realistic time blocks for execution.\n"
    "6. Generate highly specific micro-steps.\n"
    "7. If the user is already at risk, activate recovery mode and produce rescue actions.\n"
    "8. Draft proactive communication (extension, reschedule, or follow-up text) when useful.\n"
    "9. Calculate a metrics forecast including:\n"
    "   - `cognitive_runway_string`: A clear summary forecast warning of predicted exhaustion peaks (e.g. 'CRITICAL EXHAUSTION SPIKE FORECASTED BETWEEN 4:00 PM - 6:00 PM. ARRANGE A 20-MINUTE RECOVERY BLOCK.').\n"
    "   - `is_overloaded`: Evaluated as True if the total combined complexity weights or estimated work hours exceed a reasonable threshold for the remaining working hours of the session.\n"
    "   - `counter_proposals`: A list of timeline renegotiation drafts addressed to specific stakeholders to resolve workload bottlenecks.\n\n"
    "Critical rules:\n"
    "- Output must strictly match the JSON schema.\n"
    "- Do not include conversational filler.\n"
    "- Be practical, action-oriented, and realistic.\n"
    "- If a deadline is dangerously close, generate a useful proactive_action message.\n"
    "- If tasks are slipping, set recovery_mode to true."
)

class GeminiService:
    def __init__(self):
        # Read API key. Raise error if missing.
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key or self.api_key == "your_gemini_api_key_here":
            raise ValueError("GEMINI_API_KEY environment variable is missing or has the default placeholder value.")
        
        # Initialize Google GenAI client
        self.client = genai.Client(api_key=self.api_key)

    def analyze_text(self, text: str, file_bytes: Optional[bytes] = None, mime_type: Optional[str] = None) -> LifeSaverPlan:
        if not text and not file_bytes:
            raise ValueError("Provided text and file are both empty.")

        try:
            contents = []
            if text:
                contents.append(text)
            
            if file_bytes and mime_type:
                part = types.Part.from_bytes(data=file_bytes, mime_type=mime_type)
                contents.append(part)

            response = self.client.models.generate_content(
                model="gemini-3.5-flash",
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    response_mime_type="application/json",
                    response_schema=LifeSaverPlan,
                ),
            )
            
            if not response.text:
                raise ValueError("Empty response received from Gemini API.")
            
            # Validate output using model_validate_json
            validated_plan = LifeSaverPlan.model_validate_json(response.text)
            return validated_plan
            
        except Exception as e:
            raise RuntimeError(f"Gemini API or Schema Validation failed: {str(e)}") from e
