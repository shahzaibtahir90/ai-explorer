from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from ..models import Activity, ActivityCompletion, User
from ..schemas import (
    ActivityCheckIn,
    ActivityCheckOut,
    ActivityDetailOut,
    ActivityItemOut,
    ActivityListItem,
    ItemResult,
)

router = APIRouter(prefix="/api/activities", tags=["activities"])


def _completed(db: Session, user: User, activity_id: int) -> bool:
    return db.get(ActivityCompletion, (user.id, activity_id)) is not None


@router.get("", response_model=list[ActivityListItem])
def list_activities(db: Session = Depends(get_db), user: User = Depends(current_user)):
    activities = db.scalars(select(Activity).order_by(Activity.sort_order, Activity.id)).all()
    return [
        ActivityListItem(
            id=a.id,
            title=a.title,
            instruction=a.instruction,
            item_count=len(a.items),
            completed=_completed(db, user, a.id),
        )
        for a in activities
    ]


@router.get("/{activity_id}", response_model=ActivityDetailOut)
def get_activity(activity_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    a = db.get(Activity, activity_id)
    if a is None:
        raise HTTPException(status_code=404, detail="Activity not found")
    # Correct groups are not sent before checking (SEC-05)
    return ActivityDetailOut(
        id=a.id,
        title=a.title,
        instruction=a.instruction,
        groups=list(a.groups),
        items=[ActivityItemOut(id=i.id, text=i.text) for i in a.items],
        completed=_completed(db, user, a.id),
    )


@router.post("/{activity_id}/check", response_model=ActivityCheckOut)
def check_activity(
    activity_id: int,
    body: ActivityCheckIn,
    db: Session = Depends(get_db),
    user: User = Depends(current_user),
):
    a = db.get(Activity, activity_id)
    if a is None:
        raise HTTPException(status_code=404, detail="Activity not found")

    placed = {p.item_id: p.group for p in body.placements}
    results: list[ItemResult] = []
    for item in a.items:
        ok = placed.get(item.id) == item.group_name
        results.append(
            ItemResult(
                item_id=item.id,
                correct=ok,
                correct_group=item.group_name,
                reason="" if ok else (item.reason or ""),
            )
        )

    all_correct = bool(results) and all(r.correct for r in results)
    if all_correct and not _completed(db, user, a.id):
        db.add(ActivityCompletion(user_id=user.id, activity_id=a.id))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
    return ActivityCheckOut(results=results, all_correct=all_correct)
