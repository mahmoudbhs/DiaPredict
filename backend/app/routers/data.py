from pathlib import Path

from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from ..services.ml_service import (
    dataset_profile,
    diabetes_rates,
    distribution,
    get_dataset_path,
    train_model,
    validate_dataset_df,
)

router = APIRouter(prefix="/data", tags=["data-admin"])


@router.post("/import")
async def import_dataset(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Fichier CSV requis")

    target: Path = get_dataset_path()
    content = await file.read()
    backup = target.read_bytes() if target.exists() else None

    try:
        import pandas as pd
        from io import BytesIO

        df = pd.read_csv(BytesIO(content))
        validation = validate_dataset_df(df)
        target.write_bytes(content)
        train_model()
    except Exception as exc:
        if backup is not None:
            target.write_bytes(backup)
        raise HTTPException(status_code=400, detail=f"Dataset invalide: {exc}") from exc

    return {
        "message": "Dataset importe et modele re-entraine",
        "path": str(target),
        "validation": validation,
    }


@router.get("/profile")
def get_profile():
    return dataset_profile()


@router.get("/distribution")
def get_distribution(feature: str = Query(...), bins: int = Query(10, ge=2, le=30)):
    try:
        return distribution(feature=feature, bins=bins)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/diabetes-rates")
def get_diabetes_rates():
    return diabetes_rates()
