import base64
import hashlib
import hmac
import os
import secrets
import time
from typing import Dict, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from ..models import User


active_tokens: Dict[str, int] = {}
revoked_tokens: set[str] = set()
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7
AUTH_SECRET = os.getenv("AUTH_SECRET", "change-me-in-production")


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * ((4 - len(data) % 4) % 4)
    return base64.urlsafe_b64decode(data + padding)


def _sign(data: str) -> str:
    digest = hmac.new(AUTH_SECRET.encode("utf-8"), data.encode("utf-8"), hashlib.sha256).digest()
    return _b64url_encode(digest)


def _create_token(user_id: int) -> str:
    issued_at = int(time.time())
    nonce = secrets.token_urlsafe(8)
    payload = f"{user_id}:{issued_at}:{nonce}"
    signature = _sign(payload)
    return f"{_b64url_encode(payload.encode('utf-8'))}.{signature}"


def _verify_token(token: str) -> int:
    try:
        encoded_payload, signature = token.split(".", 1)
        payload = _b64url_decode(encoded_payload).decode("utf-8")
        if not hmac.compare_digest(_sign(payload), signature):
            raise ValueError("invalid signature")

        user_id_str, issued_at_str, _nonce = payload.split(":", 2)
        issued_at = int(issued_at_str)
        if int(time.time()) - issued_at > TOKEN_TTL_SECONDS:
            raise ValueError("expired token")
        return int(user_id_str)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token invalide") from exc


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def register_user(db: Session, email: str, full_name: str, password: str) -> User:
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email deja utilise")

    user = User(email=email, full_name=full_name, password_hash=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login_user(db: Session, email: str, password: str) -> str:
    user = db.query(User).filter(User.email == email).first()
    if not user or user.password_hash != hash_password(password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Identifiants invalides")

    token = _create_token(user.id)
    active_tokens[token] = user.id
    return token


def get_user_id_from_token(token: Optional[str]) -> int:
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token invalide")
    if token in revoked_tokens:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token invalide")

    if token in active_tokens:
        return active_tokens[token]

    return _verify_token(token)


def logout_token(token: Optional[str]) -> None:
    if not token:
        return
    revoked_tokens.add(token)
    if token in active_tokens:
        del active_tokens[token]


def get_user_from_token(db: Session, token: Optional[str]) -> User:
    user_id = get_user_id_from_token(token)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Utilisateur introuvable")
    return user


def get_or_create_demo_user_id(db: Session) -> int:
    demo_email = "demo@local.app"
    user = db.query(User).filter(User.email == demo_email).first()
    if user:
        return user.id
    user = User(email=demo_email, full_name="Utilisateur Demo", password_hash=hash_password("demo1234"))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user.id
