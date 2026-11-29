from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    grade: int = Field(ge=7, le=8)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    full_name: str
    grade: int


class LessonOut(BaseModel):
    id: int
    title: str
    topic: str | None
    minutes: int
    completed: bool


class CardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    body: str
    sort_order: int


class LessonDetailOut(BaseModel):
    lesson: LessonOut
    cards: list[CardOut]


class QuestionOut(BaseModel):
    id: int
    question_text: str
    options: list[str]


class QuizOut(BaseModel):
    id: int
    title: str
    lesson_id: int
    questions: list[QuestionOut]


class AnswerIn(BaseModel):
    question_id: int
    chosen_index: int


class SubmitIn(BaseModel):
    answers: list[AnswerIn]


class QuestionResult(BaseModel):
    question_id: int
    correct: bool
    correct_index: int
    explanation: str


class AttemptOut(BaseModel):
    id: int
    score: int
    total: int
    percent: int
    results: list[QuestionResult]


class DashboardOut(BaseModel):
    full_name: str
    lessons_completed: int
    lessons_total: int
    average_quiz_score: int | None
    next_lesson_id: int | None
