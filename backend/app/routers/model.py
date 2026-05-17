from fastapi import APIRouter, Query

from ..services.ml_service import get_training_report, threshold_analysis

router = APIRouter(prefix="/model", tags=["model"])


@router.get("/report")
def model_report():
    return get_training_report()


@router.get("/metrics")
def model_metrics():
    report = get_training_report()
    metrics = report.get("metrics", {})
    confusion = report.get("confusion_matrix", {}).get("matrix", [[0, 0], [0, 0]])
    return {
        "selected_model": report.get("selected_model"),
        "decision_threshold": report.get("decision_threshold"),
        "metrics": metrics,
        "false_positives": confusion[0][1] if len(confusion) > 0 else 0,
        "false_negatives": confusion[1][0] if len(confusion) > 1 else 0,
    }


@router.get("/feature-importance")
def model_feature_importance():
    report = get_training_report()
    fi = report.get("feature_importance", {})
    return [{"feature": k, "importance": float(v)} for k, v in sorted(fi.items(), key=lambda x: x[1], reverse=True)]


@router.get("/threshold-analysis")
def model_threshold_analysis(thresholds: list[float] | None = Query(default=None)):
    return threshold_analysis(thresholds)
