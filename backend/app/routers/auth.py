from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import RegisterRequest, LoginRequest, AuthResponse
from ..services.auth_service import register_user, login_user, get_user_from_token, logout_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    user = register_user(db, payload.email, payload.full_name, payload.password)
    token = login_user(db, payload.email, payload.password)
    role = "admin" if user.email.lower() == "admin@diapredict.ai" else "patient"
    return AuthResponse(token=token, user_id=user.id, full_name=user.full_name, email=user.email, role=role)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    token = login_user(db, payload.email, payload.password)
    user = db.query(User).filter_by(email=payload.email).first()
    role = "admin" if user.email.lower() == "admin@diapredict.ai" else "patient"
    return AuthResponse(token=token, user_id=user.id, full_name=user.full_name, email=user.email, role=role)


@router.get("/me")
def me(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    token = authorization.replace("Bearer ", "") if authorization else None
    user = get_user_from_token(db, token)
    role = "admin" if user.email.lower() == "admin@diapredict.ai" else "patient"
    return {"id": user.id, "email": user.email, "full_name": user.full_name, "role": role}


@router.post("/logout")
def logout(authorization: str | None = Header(default=None)):
    token = authorization.replace("Bearer ", "") if authorization else None
    logout_token(token)
    return {"ok": True}
