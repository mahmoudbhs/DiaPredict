from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

MODEL: RandomForestClassifier | None = None
FEATURE_IMPORTANCES: Dict[str, float] = {}
FEATURES: List[str] = []
FEATURE_DEFAULTS: Dict[str, float] = {}
TARGET: str = "diabetes"
MODEL_METRICS: Dict[str, float] = {}
DECISION_THRESHOLD: float = 0.5
SELECTED_MODEL_NAME: str = "RandomForest"
LAST_Y_TEST: np.ndarray | None = None
LAST_Y_PROB: np.ndarray | None = None


def _paths() -> tuple[Path, Path, Path]:
    root = Path(__file__).resolve().parents[2]
    return root / "data" / "diabetes.csv", root / "data" / "model_report.json", root / "data" / "model.joblib"


def get_dataset_path() -> Path:
    csv_path, _, _ = _paths()
    return csv_path


def _generate_synthetic_dataset(size: int = 1200) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    age = rng.integers(18, 85, size=size)
    bmi = rng.normal(28, 5, size=size).clip(16, 50)
    hypertension = rng.integers(0, 2, size=size)
    glucose = rng.normal(120, 30, size=size).clip(60, 300)
    physical_activity = rng.integers(0, 8, size=size)
    family_history = rng.integers(0, 2, size=size)

    raw_score = (
        0.015 * age
        + 0.06 * bmi
        + 0.9 * hypertension
        + 0.03 * glucose
        - 0.17 * physical_activity
        + 1.1 * family_history
        - 5.4
    )
    probability = 1 / (1 + np.exp(-raw_score))
    y = (probability > 0.5).astype(int)

    return pd.DataFrame(
        {
            "age": age,
            "bmi": bmi,
            "hypertension": hypertension,
            "glucose": glucose,
            "physical_activity": physical_activity,
            "family_history": family_history,
            "diabetes": y,
        }
    )


def _load_dataset() -> pd.DataFrame:
    csv_path, _, _ = _paths()
    if csv_path.exists():
        return pd.read_csv(csv_path)
    return _generate_synthetic_dataset()


def _prepare_dataset(df: pd.DataFrame) -> tuple[pd.DataFrame, str, List[str]]:
    data = df.copy()

    # Schema 1: dataset BRFSS
    if "Diabetes_012" in data.columns:
        data = data.replace([np.inf, -np.inf], np.nan)
        data = data.dropna().copy()
        data["diabetes"] = (data["Diabetes_012"] >= 1).astype(int)
        data = data.drop(columns=["Diabetes_012"])

        for col in data.columns:
            data[col] = pd.to_numeric(data[col], errors="coerce")
        data = data.dropna().copy()

        if "BMI" in data.columns:
            data = data[(data["BMI"] >= 12) & (data["BMI"] <= 70)]
        if "Age" in data.columns:
            data = data[(data["Age"] >= 1) & (data["Age"] <= 13)]

        features = [c for c in data.columns if c != "diabetes"]
        return data, "diabetes", features

    # Schema 2: custom dataset
    required = {"age", "bmi", "hypertension", "glucose", "physical_activity", "family_history", "diabetes"}
    missing = required - set(data.columns)
    if missing:
        raise ValueError(f"Colonnes manquantes dans le dataset: {sorted(missing)}")

    for col in required:
        data[col] = pd.to_numeric(data[col], errors="coerce")
    data = data.dropna().copy()
    data = data[(data["bmi"] >= 10) & (data["bmi"] <= 60)]
    data = data[(data["age"] >= 18) & (data["age"] <= 100)]
    data = data[(data["glucose"] >= 50) & (data["glucose"] <= 300)]

    features = ["age", "bmi", "hypertension", "glucose", "physical_activity", "family_history"]
    return data, "diabetes", features


def _save_report(report: Dict) -> None:
    _, report_path, _ = _paths()
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")


def _save_model_artifact() -> None:
    _, _, model_path = _paths()
    artifact = {
        "model": MODEL,
        "features": FEATURES,
        "feature_defaults": FEATURE_DEFAULTS,
        "target": TARGET,
        "feature_importances": FEATURE_IMPORTANCES,
        "decision_threshold": DECISION_THRESHOLD,
        "selected_model": SELECTED_MODEL_NAME,
        "metrics": MODEL_METRICS,
    }
    joblib.dump(artifact, model_path)


def _load_model_artifact() -> bool:
    global MODEL, FEATURES, FEATURE_DEFAULTS, TARGET, FEATURE_IMPORTANCES, DECISION_THRESHOLD, SELECTED_MODEL_NAME, MODEL_METRICS
    _, _, model_path = _paths()
    if not model_path.exists():
        return False
    artifact = joblib.load(model_path)
    MODEL = artifact.get("model")
    FEATURES = artifact.get("features", [])
    FEATURE_DEFAULTS = artifact.get("feature_defaults", {})
    TARGET = artifact.get("target", "diabetes")
    FEATURE_IMPORTANCES = artifact.get("feature_importances", {})
    DECISION_THRESHOLD = float(artifact.get("decision_threshold", 0.5))
    SELECTED_MODEL_NAME = artifact.get("selected_model", "RandomForest")
    MODEL_METRICS = artifact.get("metrics", {})
    return MODEL is not None


def validate_dataset_df(df: pd.DataFrame) -> Dict:
    if df.empty:
        raise ValueError("Le fichier CSV est vide.")

    # Support BRFSS schema
    if "Diabetes_012" in df.columns:
        mandatory = ["Diabetes_012", "BMI", "Age", "PhysActivity", "HighBP"]
        missing = [c for c in mandatory if c not in df.columns]
        if missing:
            raise ValueError(f"Colonnes BRFSS manquantes: {missing}")
        numeric = [c for c in mandatory]
        for c in numeric:
            converted = pd.to_numeric(df[c], errors="coerce")
            invalid_count = int(converted.isna().sum())
            if invalid_count > 0:
                raise ValueError(f"Colonne '{c}' contient {invalid_count} valeur(s) non numerique(s).")
        return {"schema": "brfss", "rows": int(df.shape[0]), "columns": list(df.columns)}

    # Support reduced custom schema
    required = ["age", "bmi", "hypertension", "glucose", "physical_activity", "family_history", "diabetes"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Colonnes manquantes: {missing}")
    for c in required:
        converted = pd.to_numeric(df[c], errors="coerce")
        invalid_count = int(converted.isna().sum())
        if invalid_count > 0:
            raise ValueError(f"Colonne '{c}' contient {invalid_count} valeur(s) non numerique(s).")
    return {"schema": "custom", "rows": int(df.shape[0]), "columns": list(df.columns)}


def train_model() -> None:
    global MODEL, FEATURE_IMPORTANCES, FEATURES, FEATURE_DEFAULTS, TARGET, MODEL_METRICS, DECISION_THRESHOLD, SELECTED_MODEL_NAME, LAST_Y_TEST, LAST_Y_PROB

    raw_df = _load_dataset()
    df, target, features = _prepare_dataset(raw_df)

    X = df[features]
    y = df[target].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    candidates = {
        "RandomForest": RandomForestClassifier(
            n_estimators=350,
            max_depth=12,
            min_samples_leaf=2,
            class_weight="balanced_subsample",
            random_state=42,
            n_jobs=-1,
        ),
        "LogisticRegression": Pipeline(
            steps=[
                ("scaler", StandardScaler()),
                ("clf", LogisticRegression(max_iter=1200, class_weight="balanced", random_state=42)),
            ]
        ),
        "GradientBoosting": GradientBoostingClassifier(random_state=42),
    }

    thresholds = np.arange(0.2, 0.91, 0.02)
    best_global = {
        "name": "",
        "model": None,
        "threshold": 0.5,
        "score": -1.0,
        "metrics": None,
        "y_pred": None,
        "y_prob": None,
    }

    for name, candidate_model in candidates.items():
        candidate_model.fit(X_train, y_train)
        y_prob = candidate_model.predict_proba(X_test)[:, 1]

        best_local = {"threshold": 0.5, "score": -1.0, "y_pred": None}
        for t in thresholds:
            pred = (y_prob >= t).astype(int)
            rec = float(recall_score(y_test, pred, zero_division=0))
            prec = float(precision_score(y_test, pred, zero_division=0))
            f1 = float(f1_score(y_test, pred, zero_division=0))

            if rec >= 0.70:
                score = 0.7 * f1 + 0.3 * prec
            else:
                score = 0.3 * f1

            if score > best_local["score"]:
                best_local = {"threshold": float(t), "score": score, "y_pred": pred}

        pred = best_local["y_pred"]
        metrics_local = {
            "accuracy": round(float(accuracy_score(y_test, pred)), 4),
            "precision": round(float(precision_score(y_test, pred, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, pred, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, pred, zero_division=0)), 4),
            "roc_auc": round(float(roc_auc_score(y_test, y_prob)), 4),
        }

        if best_local["score"] > best_global["score"]:
            best_global = {
                "name": name,
                "model": candidate_model,
                "threshold": best_local["threshold"],
                "score": best_local["score"],
                "metrics": metrics_local,
                "y_pred": pred,
                "y_prob": y_prob,
            }

    model = best_global["model"]
    DECISION_THRESHOLD = best_global["threshold"]
    SELECTED_MODEL_NAME = best_global["name"]
    y_pred = best_global["y_pred"]
    y_prob = best_global["y_prob"]

    metrics = best_global["metrics"]
    cm = confusion_matrix(y_test, y_pred).tolist()

    MODEL = model
    TARGET = target
    FEATURES = features
    FEATURE_DEFAULTS = {col: float(X_train[col].median()) for col in features}
    if hasattr(model, "feature_importances_"):
        FEATURE_IMPORTANCES = {feature: float(importance) for feature, importance in zip(features, model.feature_importances_)}
    elif isinstance(model, Pipeline):
        coefs = np.abs(model.named_steps["clf"].coef_[0])
        total = float(np.sum(coefs)) if float(np.sum(coefs)) > 0 else 1.0
        FEATURE_IMPORTANCES = {feature: float(c / total) for feature, c in zip(features, coefs)}
    else:
        FEATURE_IMPORTANCES = {feature: 0.0 for feature in features}
    MODEL_METRICS = metrics
    LAST_Y_TEST = np.array(y_test)
    LAST_Y_PROB = np.array(y_prob)

    _save_report(
        {
            "dataset_rows": int(len(df)),
            "features": features,
            "target": target,
            "selected_model": SELECTED_MODEL_NAME,
            "decision_threshold": DECISION_THRESHOLD,
            "metrics": metrics,
            "confusion_matrix": {
                "labels": [0, 1],
                "matrix": cm,
            },
            "feature_importance": FEATURE_IMPORTANCES,
        }
    )
    _save_model_artifact()


def get_training_report() -> Dict:
    if MODEL is None:
        if not _load_model_artifact():
            train_model()
    _, report_path, _ = _paths()
    if report_path.exists():
        return json.loads(report_path.read_text(encoding="utf-8"))
    return {
        "metrics": MODEL_METRICS,
        "feature_importance": FEATURE_IMPORTANCES,
        "features": FEATURES,
    }


def threshold_analysis(thresholds: List[float] | None = None) -> Dict:
    if MODEL is None or LAST_Y_TEST is None or LAST_Y_PROB is None:
        train_model()

    values = thresholds or [0.3, 0.4, 0.5, 0.6, 0.7]
    rows = []
    for t in values:
        pred = (LAST_Y_PROB >= float(t)).astype(int)
        cm = confusion_matrix(LAST_Y_TEST, pred).tolist()
        rows.append(
            {
                "threshold": round(float(t), 2),
                "accuracy": round(float(accuracy_score(LAST_Y_TEST, pred)), 4),
                "precision": round(float(precision_score(LAST_Y_TEST, pred, zero_division=0)), 4),
                "recall": round(float(recall_score(LAST_Y_TEST, pred, zero_division=0)), 4),
                "f1": round(float(f1_score(LAST_Y_TEST, pred, zero_division=0)), 4),
                "confusion_matrix": {"labels": [0, 1], "matrix": cm},
            }
        )

    return {
        "selected_model": SELECTED_MODEL_NAME,
        "current_threshold": DECISION_THRESHOLD,
        "analysis": rows,
    }


def dataset_profile() -> Dict:
    df = _load_dataset()
    prepared, target, _ = _prepare_dataset(df)
    positive_rate = float(prepared[target].mean()) if len(prepared) else 0.0
    return {
        "rows": int(df.shape[0]),
        "columns": list(df.columns),
        "missing_values": {k: int(v) for k, v in df.isna().sum().to_dict().items()},
        "prepared_rows": int(prepared.shape[0]),
        "diabetes_rate": round(positive_rate, 4),
    }


def distribution(feature: str, bins: int = 10) -> Dict:
    df = _load_dataset()
    prepared, target, _ = _prepare_dataset(df)
    if feature not in prepared.columns:
        raise ValueError(f"Feature inconnue: {feature}")

    series = prepared[feature]
    if pd.api.types.is_numeric_dtype(series):
        binned = pd.cut(series, bins=bins)
        counts = binned.value_counts().sort_index()
        payload = [{"bucket": str(k), "count": int(v)} for k, v in counts.items()]
    else:
        counts = series.value_counts()
        payload = [{"bucket": str(k), "count": int(v)} for k, v in counts.items()]

    return {
        "feature": feature,
        "distribution": payload,
        "diabetes_rate": round(float(prepared[target].mean()), 4),
    }


def diabetes_rates() -> Dict:
    df = _load_dataset()
    prepared, target, _ = _prepare_dataset(df)

    def _group_rate(col: str, buckets: int = 6) -> List[Dict]:
        if col not in prepared.columns:
            return []
        s = prepared[col]
        if pd.api.types.is_numeric_dtype(s):
            binned = pd.cut(s, bins=buckets)
            tmp = prepared.assign(_bucket=binned).groupby("_bucket", observed=False)[target].mean().reset_index()
            out = []
            for _, r in tmp.iterrows():
                value = r[target]
                if pd.isna(value):
                    continue
                out.append({"bucket": str(r["_bucket"]), "diabetes_rate": round(float(value), 4)})
            return out
        tmp = prepared.groupby(col)[target].mean().reset_index()
        out = []
        for _, r in tmp.iterrows():
            value = r[target]
            if pd.isna(value):
                continue
            out.append({"bucket": str(r[col]), "diabetes_rate": round(float(value), 4)})
        return out

    return {
        "age_rate": _group_rate("Age" if "Age" in prepared.columns else "age"),
        "bmi_rate": _group_rate("BMI" if "BMI" in prepared.columns else "bmi"),
        "physical_activity_rate": _group_rate("PhysActivity" if "PhysActivity" in prepared.columns else "physical_activity"),
    }


def _risk_label(probability: float) -> str:
    if probability < 0.33:
        return "faible"
    if probability < 0.66:
        return "moyen"
    return "eleve"


def _recommendation(payload: Dict) -> str:
    actions: List[str] = []
    bmi = payload.get("bmi") or payload.get("BMI")
    activity = payload.get("physical_activity")
    high_bp = payload.get("hypertension", payload.get("HighBP"))

    if bmi is not None and bmi >= 30:
        actions.append("viser une reduction progressive du poids")
    if activity is not None and activity <= 2:
        actions.append("augmenter l'activite physique")
    if high_bp == 1:
        actions.append("surveiller la tension arterielle")

    if not actions:
        return "Maintenir vos bonnes habitudes et faire un suivi medical regulier."
    return "Priorites: " + "; ".join(actions) + "."


def _age_to_brfss_bucket(age: float) -> float:
    if age < 25:
        return 2.0
    if age < 35:
        return 4.0
    if age < 45:
        return 6.0
    if age < 55:
        return 8.0
    if age < 65:
        return 10.0
    return 12.0


def _normalize_payload_for_features(payload: Dict) -> Dict:
    mapped = dict(payload)

    if "HighBP" in FEATURES:
        age = float(payload.get("age", 40))
        bmi = float(payload.get("bmi", 27))
        hypertension = int(payload.get("hypertension", 0))
        glucose = float(payload.get("glucose", 110))
        activity = int(payload.get("physical_activity", 3))
        family = int(payload.get("family_history", 0))

        mapped.update(
            {
                "HighBP": float(hypertension),
                "BMI": float(bmi),
                "PhysActivity": 1.0 if activity >= 3 else 0.0,
                "Age": _age_to_brfss_bucket(age),
                "HighChol": 1.0 if glucose >= 140 else 0.0,
                "HeartDiseaseorAttack": 1.0 if (hypertension == 1 and age >= 55) else 0.0,
                "DiffWalk": 1.0 if (bmi >= 32 or age >= 65) else 0.0,
                "GenHlth": 4.0 if bmi >= 32 else 3.0 if bmi >= 27 else 2.0,
                "MentHlth": 3.0 if family else 1.0,
                "PhysHlth": 5.0 if (hypertension == 1 or bmi >= 30) else 2.0,
                "Smoker": 1.0 if family else 0.0,
                "Stroke": 0.0,
                "CholCheck": 1.0,
                "Fruits": 1.0,
                "Veggies": 1.0,
                "HvyAlcoholConsump": 0.0,
                "AnyHealthcare": 1.0,
                "NoDocbcCost": 0.0,
                "Sex": 0.0,
                "Education": 4.0,
                "Income": 5.0,
            }
        )

    return mapped


def predict(payload: Dict) -> Tuple[str, float, List[str], str]:
    if MODEL is None:
        if not _load_model_artifact():
            train_model()

    normalized = _normalize_payload_for_features(payload)
    row = []
    for feature in FEATURES:
        if feature in normalized:
            row.append(float(normalized[feature]))
        else:
            row.append(float(FEATURE_DEFAULTS.get(feature, 0.0)))

    values = np.array([row], dtype=float)
    probability = float(MODEL.predict_proba(values)[0][1])
    label = _risk_label(probability)

    ranked = sorted(FEATURE_IMPORTANCES.items(), key=lambda x: x[1], reverse=True)
    top_factors = [k for k, _ in ranked[:3]]
    recommendation = _recommendation(payload)
    return label, probability, top_factors, recommendation
