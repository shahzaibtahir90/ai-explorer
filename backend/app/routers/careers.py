from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from ..models import Career, User
from ..schemas import CareerOut

router = APIRouter(prefix="/api/careers", tags=["careers"])


@router.get("", response_model=list[CareerOut])
def list_careers(db: Session = Depends(get_db), user: User = Depends(current_user)):
    return db.scalars(select(Career).order_by(Career.sort_order, Career.id)).all()
