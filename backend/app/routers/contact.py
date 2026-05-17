from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ContactMessage
from ..schemas import ContactMessageCreate, ContactMessageResponse
from ..services.email_service import send_contact_email

router = APIRouter(prefix="/contact", tags=["Contact"])


@router.post("", response_model=ContactMessageResponse, status_code=status.HTTP_201_CREATED)
def create_contact_message(payload: ContactMessageCreate, db: Session = Depends(get_db)):
    item = ContactMessage(
        full_name=payload.full_name.strip(),
        email=payload.email.lower().strip(),
        message=payload.message.strip(),
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    send_contact_email(
        full_name=item.full_name,
        email=item.email,
        message=item.message,
    )
    return item
