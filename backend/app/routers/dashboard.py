from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from ..models import Activity, ActivityCompletion, Attempt, Lesson, Progress, Quiz, User
from ..schemas import DashboardOut, RecentAttempt, TopicProgress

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

    # Progress per topic, in the order topics first appear in the lesson list
    topics: dict[str, TopicProgress] = {}
    for l in lessons:
        name = l.topic or "General"
        tp = topics.setdefault(name, TopicProgress(topic=name, completed=0, total=0))
        tp.total += 1
        tp.completed += int(l.id in done_ids)

    activities_total = db.scalar(select(func.count(Activity.id))) or 0
    activities_done = db.scalar(
        select(func.count()).select_from(ActivityCompletion).where(ActivityCompletion.user_id == user.id)
    ) or 0

    recent = db.execute(
        select(Attempt, Quiz.title)
        .join(Quiz, Quiz.id == Attempt.quiz_id)
        .where(Attempt.user_id == user.id)
        .order_by(Attempt.created_at.desc(), Attempt.id.desc())
        .limit(5)
    ).all()

    return DashboardOut(
        full_name=user.full_name,
        lessons_completed=len(done_ids),
        lessons_total=len(lessons),
        average_quiz_score=round(avg_percent) if avg_percent is not None else None,
        activities_completed=activities_done,
        activities_total=activities_total,
        next_lesson_id=next_lesson.id if next_lesson else None,
        topic_progress=list(topics.values()),
        recent_attempts=[
            RecentAttempt(
                id=a.id,
                quiz_title=title,
                percent=round(100 * a.score / a.total) if a.total else 0,
                created_at=a.created_at.isoformat(),
            )
            for a, title in recent
        ],
    )
