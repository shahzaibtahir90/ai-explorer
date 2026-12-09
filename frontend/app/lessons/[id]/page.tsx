"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { Lesson, LessonDetail } from "@/lib/types";

export default function LessonPage() {
  return (
    <AppPage>
      <LessonView />
    </AppPage>
  );
}

function LessonView() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<LessonDetail | null>(null);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIndex(0);
    setFinished(false);
    api<LessonDetail>(`/api/lessons/${id}`)
      .then(setData)
      .catch((e: Error) => setError(e.message));
    api<Lesson[]>("/api/lessons").then(setAllLessons).catch(() => {});
  }, [id]);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <p className="text-muted">Loading...</p>;

  const { lesson, cards, quiz_id } = data;
  const card = cards[index];
  const isLast = index === cards.length - 1;
  const alreadyDone = lesson.completed || finished;

  async function markComplete() {
    try {
      await api(`/api/lessons/${id}/complete`, { method: "POST" });
      setFinished(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <nav className="text-sm text-muted">
        <Link href="/lessons" className="underline">Lessons</Link> / {lesson.title}
      </nav>

      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-display text-3xl font-bold">{lesson.title}</h1>
            {cards.length > 0 && (
              <span className="text-sm font-semibold text-muted">
                Card {index + 1} of {cards.length} · about {lesson.minutes} min
              </span>
            )}
          </header>

          {cards.length === 0 ? (
            <p className="text-muted">This lesson has no cards yet.</p>
          ) : (
            <>
              <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={cards.length} aria-valuenow={index + 1}>
                {cards.map((c, i) => (
                  <div key={c.id} className={`h-2 flex-1 rounded-full ${i <= index ? "bg-accent" : "bg-line"}`} />
                ))}
              </div>

              <article className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
                <p className="text-lg leading-relaxed">{card.body}</p>
              </article>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => setIndex((i) => i - 1)}
                  className="h-11 rounded-lg border border-line px-6 font-semibold disabled:opacity-40"
                >
                  Back
                </button>
                {isLast ? (
                  <button
                    type="button"
                    onClick={markComplete}
                    disabled={alreadyDone}
                    className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-ink disabled:opacity-60"
                  >
                    {alreadyDone ? "Completed" : "Mark complete"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIndex((i) => i + 1)}
                    className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-ink"
                  >
                    Next card
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <aside className="flex flex-col gap-6">
          <section className="rounded-xl border border-line bg-surface p-5">
            <h2 className="font-display text-base font-semibold">In this course</h2>
            <ol className="mt-3 flex flex-col gap-2">
              {allLessons.map((l, i) => (
                <li key={l.id}>
                  <Link
                    href={`/lessons/${l.id}`}
                    className={`text-sm ${l.id === lesson.id ? "font-bold text-primary" : "text-muted hover:text-ink"}`}
                  >
                    {i + 1}. {l.title} {l.completed ? "✓" : ""}
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-dashed border-line bg-surface p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">At the end</h2>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/activities" className="flex h-11 items-center justify-center rounded-lg border border-line font-semibold">
                Try the activity
              </Link>
              {quiz_id && (
                <Link href={`/quiz/${quiz_id}`} className="flex h-11 items-center justify-center rounded-lg bg-primary font-semibold text-primary-ink">
                  Take the quiz
                </Link>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
