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
    quiz_id: int | None = None


class QuestionOut(BaseModel):
    id: int
    question_text: str
    options: list[str]


class QuizOut(BaseModel):
    id: int
    title: str
    lesson_id: int
    questions: list[QuestionOut]


class QuizListItem(BaseModel):
    id: int
    title: str
    lesson_id: int
    lesson_title: str
    best_percent: int | None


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


class TopicProgress(BaseModel):
    topic: str
    completed: int
    total: int


class RecentAttempt(BaseModel):
    id: int
    quiz_title: str
    percent: int
    created_at: str


class DashboardOut(BaseModel):
    full_name: str
    lessons_completed: int
    lessons_total: int
    average_quiz_score: int | None
    activities_completed: int
    activities_total: int
    next_lesson_id: int | None
    topic_progress: list[TopicProgress]
    recent_attempts: list[RecentAttempt]


class ActivityListItem(BaseModel):
    id: int
    title: str
    instruction: str
    item_count: int
    completed: bool


class ActivityItemOut(BaseModel):
    id: int
    text: str


class ActivityDetailOut(BaseModel):
    id: int
    title: str
    instruction: str
    groups: list[str]
    items: list[ActivityItemOut]
    completed: bool


class PlacementIn(BaseModel):
    item_id: int
    group: str


class ActivityCheckIn(BaseModel):
    placements: list[PlacementIn]


class ItemResult(BaseModel):
    item_id: int
    correct: bool
    correct_group: str
    reason: str


class ActivityCheckOut(BaseModel):
    results: list[ItemResult]
    all_correct: bool


class CareerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str
    skills: list[str]
