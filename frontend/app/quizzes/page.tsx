"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { QuizListItem } from "@/lib/types";

export default function QuizzesPage() {
  return (
    <AppPage>
      <Quizzes />
    </AppPage>
  );
}

function Quizzes() {
  const [quizzes, setQuizzes] = useState<QuizListItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<QuizListItem[]>("/api/quizzes")
      .then(setQuizzes)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!quizzes) return <p className="text-muted">Loading...</p>;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-bold">Quizzes</h1>
        <p className="mt-1 text-sm text-muted">Your best score is shown for each quiz.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {quizzes.map((q) => (
          <div key={q.id} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{q.lesson_title}</p>
              <p className="mt-1 text-lg font-semibold">{q.title}</p>
              <p className="mt-1 text-sm text-muted">
                Best score: {q.best_percent === null ? "not taken yet" : `${q.best_percent}%`}
              </p>
            </div>
            <Link href={`/quiz/${q.id}`} className="h-11 shrink-0 rounded-lg bg-primary px-5 leading-[2.75rem] font-semibold text-primary-ink">
              {q.best_percent === null ? "Start" : "Retake"}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
