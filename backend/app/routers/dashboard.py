from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from ..models import Attempt, Lesson, Progress, User
from ..schemas import DashboardOut

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardOut)
def dashboard(db: Session = Depends(get_db), user: User = Depends(current_user)):
    lessons = db.scalars(select(Lesson).order_by(Lesson.sort_order, Lesson.id)).all()
    done_ids = set(db.scalars(select(Progress.lesson_id).where(Progress.user_id == user.id)).all())

    avg_percent = db.scalar(
        select(func.avg(100.0 * Attempt.score / Attempt.total)).where(
            Attempt.user_id == user.id, Attempt.total > 0
        )
    )
    next_lesson = next((l for l in lessons if l.id not in done_ids), None)

    return DashboardOut(
        full_name=user.full_name,
        lessons_completed=len(done_ids),
        lessons_total=len(lessons),
        average_quiz_score=round(avg_percent) if avg_percent is not None else None,
        next_lesson_id=next_lesson.id if next_lesson else None,
    )
