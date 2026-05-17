from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Prediction
from ..schemas import HealthForm, PredictionResponse, PredictionHistoryItem
from ..services.auth_service import get_user_id_from_token
from ..services.groq_service import generate_health_insight, groq_enabled
from ..services.ml_service import predict

router = APIRouter(prefix="/predict", tags=["predict"])


@router.post("", response_model=PredictionResponse)
def run_prediction(
    payload: HealthForm,
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    token = authorization.replace("Bearer ", "") if authorization else None
    user_id = get_user_id_from_token(token)
    label, probability, top_factors, recommendation = predict(payload.model_dump())

    row = Prediction(
        user_id=user_id,
        age=payload.age,
        bmi=payload.bmi,
        hypertension=payload.hypertension,
        glucose=payload.glucose,
        physical_activity=payload.physical_activity,
        family_history=payload.family_history,
        probability=probability,
        risk_label=label,
        top_factors=", ".join(top_factors),
        recommendation=recommendation,
    )
    db.add(row)
    db.commit()

    ai_analysis = None
    if groq_enabled():
        ai_analysis = generate_health_insight(
            {
                "risk_label": label,
                "probability_percent": round(probability * 100, 2),
                "top_factors": top_factors,
                "recommendation": recommendation,
                "inputs": payload.model_dump(),
            }
        ) or None

    return PredictionResponse(
        risk_label=label,
        probability=round(probability * 100, 2),
        top_factors=top_factors,
        recommendation=recommendation,
        ai_analysis=ai_analysis,
    )


@router.get("/history", response_model=list[PredictionHistoryItem])
def prediction_history(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    token = authorization.replace("Bearer ", "") if authorization else None
    user_id = get_user_id_from_token(token)
    rows = (
        db.query(Prediction)
        .filter(Prediction.user_id == user_id)
        .order_by(Prediction.created_at.desc())
        .all()
    )
    return rows
