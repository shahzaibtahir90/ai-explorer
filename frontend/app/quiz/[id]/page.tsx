"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { Attempt, Quiz } from "@/lib/types";

export default function QuizPage() {
  return (
    <AppPage>
      <QuizView />
    </AppPage>
  );
}

function QuizView() {
  const { id } = useParams<{ id: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<Attempt | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Quiz>(`/api/quizzes/${id}`)
      .then(setQuiz)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) return <Alert>{error}</Alert>;
  if (!quiz) return <p className="text-muted">Loading...</p>;

  const answered = quiz.questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answered === quiz.questions.length;

  async function submit() {
    setSubmitting(true);
    setError("");
    try {
      const out = await api<Attempt>(`/api/quizzes/${id}/attempts`, {
        method: "POST",
        body: JSON.stringify({
          answers: quiz!.questions.map((q) => ({ question_id: q.id, chosen_index: answers[q.id] })),
        }),
      });
      setResult(out);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const byId = new Map(quiz.questions.map((q) => [q.id, q]));
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header>
          <p className="text-sm text-muted">{quiz.title}</p>
          <h1 className="mt-1 font-display text-3xl font-bold">
            Score: {result.score} of {result.total} ({result.percent}%)
          </h1>
        </header>

        {result.results.map((r, i) => {
          const q = byId.get(r.question_id);
          if (!q) return null;
          return (
            <section key={r.question_id} className="rounded-xl border border-line bg-surface p-5">
              <p className="font-semibold">
                {i + 1}. {q.question_text}
              </p>
              <p className={`mt-2 text-sm font-semibold ${r.correct ? "text-success" : "text-danger"}`}>
                {r.correct ? "Correct" : `Not quite. The right answer is: ${q.options[r.correct_index]}`}
              </p>
              {!r.correct && r.explanation && <p className="mt-2 text-sm text-muted">{r.explanation}</p>}
            </section>
          );
        })}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setAnswers({});
            }}
            className="h-11 rounded-lg border border-line px-5 font-semibold"
          >
            Try again
          </button>
          <Link href="/quizzes" className="flex h-11 items-center rounded-lg bg-primary px-5 font-semibold text-primary-ink">
            All quizzes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_260px]">
      <div className="flex min-w-0 flex-col gap-6">
        <header>
          <p className="text-sm text-muted">{quiz.questions.length} questions</p>
          <h1 className="mt-1 font-display text-3xl font-bold">{quiz.title}</h1>
        </header>

        {quiz.questions.map((q, i) => (
          <fieldset key={q.id} id={`q-${q.id}`} className="scroll-mt-8 rounded-xl border border-line bg-surface p-5">
            <legend className="px-1 font-semibold">
              {i + 1}. {q.question_text}
            </legend>
            <div className="mt-3 flex flex-col gap-2">
              {q.options.map((opt, optIndex) => {
                const selected = answers[q.id] === optIndex;
                return (
                  <label
                    key={optIndex}
                    className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 ${
                      selected ? "border-accent bg-bg font-semibold" : "border-line"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={selected}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: optIndex }))}
                      className="h-4 w-4"
                    />
                    {opt}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        {error && <Alert>{error}</Alert>}

        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {answered} of {quiz.questions.length} answered
          </p>
          <button
            type="button"
            onClick={submit}
            disabled={!allAnswered || submitting}
            className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-ink disabled:opacity-50"
          >
            {submitting ? "Checking..." : "Submit answers"}
          </button>
        </div>
      </div>

      <aside className="flex flex-col gap-6">
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="font-display text-base font-semibold">Question map</h2>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {quiz.questions.map((q, i) => (
              <a
                key={q.id}
                href={`#q-${q.id}`}
                className={`grid h-9 place-items-center rounded-lg border text-sm font-semibold ${
                  answers[q.id] !== undefined ? "border-accent bg-accent/15" : "border-line"
                }`}
              >
                {i + 1}
              </a>
            ))}
          </div>
        </section>
        <section className="rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
          Answer every question, then submit. You will see your score and an explanation for each wrong answer.
        </section>
      </aside>
    </div>
  );
}
