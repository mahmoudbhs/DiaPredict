from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models import Prediction
from ..schemas import DashboardStats
from ..services.auth_service import get_user_id_from_token

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def stats(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    token = authorization.replace("Bearer ", "") if authorization else None
    user_id = get_user_id_from_token(token)

    rows = db.query(Prediction).filter(Prediction.user_id == user_id).all()
    total = len(rows)
    avg_probability = round((sum(r.probability for r in rows) / total) * 100, 2) if total else 0

    dist = {"faible": 0, "moyen": 0, "eleve": 0}
    points = []
    for r in rows:
        if r.risk_label in dist:
            dist[r.risk_label] += 1
        points.append({"bmi": r.bmi, "probability": round(r.probability * 100, 2)})

    return DashboardStats(
        total_predictions=total,
        avg_probability=avg_probability,
        risk_distribution=dist,
        bmi_vs_probability=points,
    )


@router.get("/global")
def global_stats(db: Session = Depends(get_db)):
    total_predictions = db.query(func.count(Prediction.id)).scalar() or 0
    avg_glucose = db.query(func.avg(Prediction.glucose)).scalar() or 0
    avg_bmi = db.query(func.avg(Prediction.bmi)).scalar() or 0

    return {
        "total_predictions": total_predictions,
        "avg_glucose": round(float(avg_glucose), 2),
        "avg_bmi": round(float(avg_bmi), 2),
    }
