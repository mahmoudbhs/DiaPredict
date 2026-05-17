import os
import smtplib
from email.message import EmailMessage

from fastapi import HTTPException, status


def _smtp_config() -> dict:
    return {
        "host": os.getenv("SMTP_HOST", "").strip(),
        "port": int(os.getenv("SMTP_PORT", "587")),
        "user": os.getenv("SMTP_USER", "").strip(),
        "password": os.getenv("SMTP_PASS", "").strip(),
        "from_email": os.getenv("SMTP_FROM", "").strip(),
        "to_email": os.getenv("CONTACT_TO_EMAIL", "").strip(),
    }


def send_contact_email(full_name: str, email: str, message: str) -> None:
    cfg = _smtp_config()
    required = ["host", "port", "user", "password", "from_email", "to_email"]
    if any(not cfg[k] for k in required):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Configuration email incomplète. Vérifiez SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, CONTACT_TO_EMAIL.",
        )

    msg = EmailMessage()
    msg["Subject"] = f"[DiabPredict Contact] Nouveau message de {full_name}"
    msg["From"] = cfg["from_email"]
    msg["To"] = cfg["to_email"]
    msg["Reply-To"] = email
    msg.set_content(
        f"Nouveau message de contact\n\n"
        f"Nom: {full_name}\n"
        f"Email: {email}\n\n"
        f"Message:\n{message}\n"
    )

    try:
        with smtplib.SMTP(cfg["host"], cfg["port"], timeout=20) as server:
            server.starttls()
            server.login(cfg["user"], cfg["password"])
            server.send_message(msg)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Envoi email impossible. Vérifiez les identifiants SMTP.",
        ) from exc
