"""Loads starter content. Safe to run more than once: each block is skipped if its table already has rows.
Run: python -m app.seed
"""
from sqlalchemy import func, select

from .db import Base, SessionLocal, engine
from .models import Activity, ActivityItem, Career, Lesson, LessonCard, Question, Quiz


def run() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.scalar(select(func.count(Lesson.id))) == 0:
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
            print("Seeded lesson and quiz")

        if db.scalar(select(func.count(Activity.id))) == 0:
            activity = Activity(
                title="AI or not AI?",
                instruction="Sort each card into the group where it belongs. Hints are free.",
                groups=["Uses AI", "Does not use AI"],
                sort_order=1,
            )
            activity.items = [
                ActivityItem(text="Voice assistant", group_name="Uses AI", sort_order=1,
                             reason="A voice assistant listens and understands speech. That needs AI."),
                ActivityItem(text="Face unlock", group_name="Uses AI", sort_order=2,
                             reason="Face unlock learns your face and recognises it. That is AI."),
                ActivityItem(text="Video recommendations", group_name="Uses AI", sort_order=3,
                             reason="Video recommendations learn what you watch. That is an AI system."),
                ActivityItem(text="Calculator", group_name="Does not use AI", sort_order=4,
                             reason="A calculator follows fixed rules that people wrote. It does not learn."),
            ]
            db.add(activity)
            print("Seeded activity")

        if db.scalar(select(func.count(Career.id))) == 0:
            db.add_all(
                [
                    Career(name="ML Engineer", description="Builds systems that learn from data.",
                           skills=["maths", "coding", "patience"], sort_order=1),
                    Career(name="Data Scientist", description="Finds patterns in numbers to answer questions.",
                           skills=["statistics", "curiosity"], sort_order=2),
                    Career(name="Prompt Designer", description="Writes clear instructions that get useful AI answers.",
                           skills=["writing", "logic"], sort_order=3),
                    Career(name="AI Ethics Consultant", description="Helps teams use AI fairly and safely.",
                           skills=["law", "empathy", "reasoning"], sort_order=4),
                ]
            )
            print("Seeded careers")

        db.commit()
        print("Seed complete")
    finally:
        db.close()


if __name__ == "__main__":
    run()
