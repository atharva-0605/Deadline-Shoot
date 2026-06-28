# pyrefly: ignore [missing-import]
from pydantic import BaseModel, Field
from typing import List, Optional

class TaskEvaluation(BaseModel):
    task_name: str = Field(description="Name or concise summary of the task.")
    eisenhower_category: str = Field(description="One of: Urgent & Important, Important but Not Urgent, Urgent but Not Important, Neither.")
    explicit_deadline: Optional[str] = Field(None, description="Stated deadline from the text, if any.")
    implied_deadline: str = Field(description="Operational deadline inferred from dependencies and sequence.")
    deadline_risk: str = Field(description="Low, Medium, or High risk of missing the deadline.")
    suggested_time_block: str = Field(description="Suggested time slot or work block to complete or start the task.")
    micro_step: str = Field(description="A very specific next action the user can do right now.")
    recovery_step: Optional[str] = Field(None, description="Short rescue action if the task is already slipping or at high risk.")
    complexity_weight: int = Field(description="Complexity weight of the task on a scale of 1 to 5 (1 being easiest, 5 being hardest).")

class CounterProposal(BaseModel):
    stakeholder: str = Field(description="Name or role of the stakeholder (e.g. Professor, Landlord, Recruiter).")
    justification: str = Field(description="Concise description of the bottleneck or overlap causing the overload.")
    email_draft: str = Field(description="Polite, structured template requesting a deadline renegotiation or extension.")

class MetricsForecast(BaseModel):
    cognitive_runway_string: str = Field(description="Summary forecast warning of predicted exhaustion peaks (e.g. 'CRITICAL EXHAUSTION SPIKE FORECASTED BETWEEN 4:00 PM - 6:00 PM. ARRANGE A 20-MINUTE RECOVERY BLOCK.').")
    is_overloaded: bool = Field(description="True if total combined complexity weights or hours exceed the remaining working hours threshold.")
    counter_proposals: List[CounterProposal] = Field(description="List of counter proposals for overload situations.")

class LifeSaverPlan(BaseModel):
    execution_plan: List[TaskEvaluation]
    today_mission: List[str] = Field(description="Top recommended actions for today in order.")
    recovery_mode: bool = Field(description="True if the system detects dangerous deadline pressure and activates rescue planning.")
    proactive_action: Optional[str] = Field(None, description="Exact communication text the user can copy and send if delay/reschedule support is needed.")
    metrics_forecast: Optional[MetricsForecast] = Field(None, description="Cognitive runway metrics and counter proposals forecast.")
