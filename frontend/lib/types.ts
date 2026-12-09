export type Lesson = {
  id: number;
  title: string;
  topic: string | null;
  minutes: number;
  completed: boolean;
};

export type LessonCard = { id: number; body: string; sort_order: number };

export type LessonDetail = {
  lesson: Lesson;
  cards: LessonCard[];
  quiz_id: number | null;
};

export type Question = { id: number; question_text: string; options: string[] };

export type Quiz = { id: number; title: string; lesson_id: number; questions: Question[] };

export type QuizListItem = {
  id: number;
  title: string;
  lesson_id: number;
  lesson_title: string;
  best_percent: number | null;
};

export type QuestionResult = {
  question_id: number;
  correct: boolean;
  correct_index: number;
  explanation: string;
};

export type Attempt = {
  id: number;
  score: number;
  total: number;
  percent: number;
  results: QuestionResult[];
};

export type TopicProgress = { topic: string; completed: number; total: number };

export type RecentAttempt = { id: number; quiz_title: string; percent: number; created_at: string };

export type DashboardData = {
  full_name: string;
  lessons_completed: number;
  lessons_total: number;
  average_quiz_score: number | null;
  activities_completed: number;
  activities_total: number;
  next_lesson_id: number | null;
  topic_progress: TopicProgress[];
  recent_attempts: RecentAttempt[];
};

export type ActivityListItem = {
  id: number;
  title: string;
  instruction: string;
  item_count: number;
  completed: boolean;
};

export type ActivityDetail = {
  id: number;
  title: string;
  instruction: string;
  groups: string[];
  items: { id: number; text: string }[];
  completed: boolean;
};

export type ItemResult = { item_id: number; correct: boolean; correct_group: string; reason: string };

export type ActivityCheck = { results: ItemResult[]; all_correct: boolean };

export type Career = { id: number; name: string; description: string; skills: string[] };
