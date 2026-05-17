from fastapi import APIRouter

from ..services.ml_service import diabetes_rates

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/profiles")
def stats_profiles():
    return diabetes_rates()
