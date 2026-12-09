from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from sqlalchemy import select

from ..models import Attempt, Lesson, Quiz, User
from ..schemas import AttemptOut, QuestionOut, QuestionResult, QuizListItem, QuizOut, SubmitIn

router = APIRouter(prefix="/api/quizzes", tags=["quizzes"])


@router.get("", response_model=list[QuizListItem])
def list_quizzes(db: Session = Depends(get_db), user: User = Depends(current_user)):
    best: dict[int, int] = {}
    for a in db.scalars(select(Attempt).where(Attempt.user_id == user.id, Attempt.total > 0)).all():
        pct = round(100 * a.score / a.total)
        best[a.quiz_id] = max(best.get(a.quiz_id, 0), pct)
    quizzes = db.scalars(select(Quiz).order_by(Quiz.id)).all()
    return [
        QuizListItem(
            id=q.id,
            title=q.title,
            lesson_id=q.lesson_id,
            lesson_title=db.get(Lesson, q.lesson_id).title,
            best_percent=best.get(q.id),
        )
        for q in quizzes
    ]


@router.get("/{quiz_id}", response_model=QuizOut)
def get_quiz(quiz_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    quiz = db.get(Quiz, quiz_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    # Correct answers are never sent before submission (SEC-05)
    return QuizOut(
        id=quiz.id,
        title=quiz.title,
        lesson_id=quiz.lesson_id,
        questions=[
            QuestionOut(id=q.id, question_text=q.question_text, options=list(q.options)) for q in quiz.questions
        ],
    )


@router.post("/{quiz_id}/attempts", status_code=201, response_model=AttemptOut)
def submit_attempt(
    quiz_id: int,
    body: SubmitIn,
    db: Session = Depends(get_db),
    user: User = Depends(current_user),
):
    quiz = db.get(Quiz, quiz_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")

    chosen = {a.question_id: a.chosen_index for a in body.answers}
    results: list[QuestionResult] = []
    score = 0
    for q in quiz.questions:
        correct = chosen.get(q.id) == q.correct_index
        score += int(correct)
        results.append(
            QuestionResult(
                question_id=q.id,
                correct=correct,
                correct_index=q.correct_index,
                explanation="" if correct else (q.explanation or ""),
            )
        )

    total = len(quiz.questions)
    attempt = Attempt(user_id=user.id, quiz_id=quiz.id, score=score, total=total)
    db.add(attempt)
    db.commit()
    percent = round(100 * score / total) if total else 0
    return AttemptOut(id=attempt.id, score=score, total=total, percent=percent, results=results)
