from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import current_user
from ..models import Attempt, Quiz, User
from ..schemas import AttemptOut, QuestionOut, QuestionResult, QuizOut, SubmitIn

router = APIRouter(prefix="/api/quizzes", tags=["quizzes"])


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
