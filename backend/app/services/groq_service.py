from __future__ import annotations

import os
from typing import Dict

import httpx

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "llama-3.1-8b-instant"


def groq_enabled() -> bool:
    return bool(os.getenv("GROQ_API_KEY"))


def generate_health_insight(payload: Dict) -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return ""

    system = (
        "Tu es un assistant santé préventive. Fournis une analyse courte, claire, non alarmiste, "
        "en français, et rappelle que ce n'est pas un diagnostic médical."
    )
    user = (
        "Analyse ce résultat de risque diabète et donne 4-5 phrases max, avec actions concrètes : "
        f"{payload}"
    )

    body = {
        "model": MODEL_NAME,
        "temperature": 0.3,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    }

    try:
        with httpx.Client(timeout=12.0) as client:
            response = client.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json=body,
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"].strip()
    except Exception:
        return ""
