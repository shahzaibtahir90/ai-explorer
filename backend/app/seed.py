"""Loads the lesson and quiz that already exist in the Supabase version. Run once: python -m app.seed"""
from sqlalchemy import select

from .db import Base, SessionLocal, engine
from .models import Lesson, LessonCard, Question, Quiz


def run() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.scalar(select(Lesson).limit(1)):
            print("Seed skipped: data already exists")
            return
        lesson = Lesson(title="What is AI?", topic="Basics", minutes=8, sort_order=1)
        lesson.cards = [
            LessonCard(body="AI means computers doing tasks that usually need human thinking.", sort_order=1),
            LessonCard(
                body="AI is all around you: voice assistants, video recommendations and face unlock on phones.",
                sort_order=2,
            ),
        ]
        quiz = Quiz(title="Quiz 1: What is AI?")
        quiz.questions = [
            Question(
                question_text="Which of these is an example of AI?",
                options=["A calculator", "A voice assistant", "A paper book"],
                correct_index=1,
                explanation="A voice assistant listens, understands and responds, which needs AI. A calculator follows fixed rules and a paper book cannot learn.",
                sort_order=1,
            )
        ]
        lesson.quizzes = [quiz]
        db.add(lesson)
        db.commit()
        print("Seed complete")
    finally:
        db.close()


if __name__ == "__main__":
    run()
