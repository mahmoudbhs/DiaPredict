from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import List


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    token: str
    user_id: int
    full_name: str
    email: EmailStr
    role: str


class HealthForm(BaseModel):
    age: int = Field(ge=18, le=100)
    bmi: float = Field(ge=10, le=60)
    hypertension: int = Field(ge=0, le=1)
    glucose: float = Field(ge=50, le=300)
    physical_activity: int = Field(ge=0, le=7, description="Days per week")
    family_history: int = Field(ge=0, le=1)


class PredictionResponse(BaseModel):
    risk_label: str
    probability: float
    top_factors: List[str]
    recommendation: str
    ai_analysis: str | None = None


class PredictionHistoryItem(BaseModel):
    id: int
    created_at: datetime
    probability: float
    risk_label: str
    bmi: float
    glucose: float

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_predictions: int
    avg_probability: float
    risk_distribution: dict
    bmi_vs_probability: List[dict]


class ContactMessageCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    message: str = Field(min_length=5, max_length=2000)


class ContactMessageResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    message: str
    created_at: datetime

    class Config:
        from_attributes = True
