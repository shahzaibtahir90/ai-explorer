from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from ..models import Lesson, Progress, User
from ..schemas import CardOut, LessonDetailOut, LessonOut

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


def _to_out(lesson: Lesson, completed: bool) -> LessonOut:
    return LessonOut(
        id=lesson.id, title=lesson.title, topic=lesson.topic, minutes=lesson.minutes, completed=completed
    )


@router.get("", response_model=list[LessonOut])
def list_lessons(db: Session = Depends(get_db), user: User = Depends(current_user)):
    done = set(db.scalars(select(Progress.lesson_id).where(Progress.user_id == user.id)).all())
    lessons = db.scalars(select(Lesson).order_by(Lesson.sort_order, Lesson.id)).all()
    return [_to_out(l, l.id in done) for l in lessons]


@router.get("/{lesson_id}", response_model=LessonDetailOut)
def get_lesson(lesson_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    lesson = db.get(Lesson, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")
    done = db.get(Progress, (user.id, lesson.id)) is not None
    return LessonDetailOut(
        lesson=_to_out(lesson, done),
        cards=[CardOut.model_validate(c) for c in lesson.cards],
        quiz_id=lesson.quizzes[0].id if lesson.quizzes else None,
    )


@router.post("/{lesson_id}/complete", status_code=201)
def complete_lesson(lesson_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    if db.get(Lesson, lesson_id) is None:
        raise HTTPException(status_code=404, detail="Lesson not found")
    if db.get(Progress, (user.id, lesson_id)) is None:
        db.add(Progress(user_id=user.id, lesson_id=lesson_id))
        try:
            db.commit()
        except IntegrityError:
            # Another request saved it first; the result is the same.
            db.rollback()
    return {"completed": True}
