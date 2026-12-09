"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  return (
    <AppPage>
      <Dashboard />
    </AppPage>
  );
}

function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<DashboardData>("/api/dashboard")
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <p className="text-muted">Loading...</p>;

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-muted">Dashboard</p>
        <h1 className="mt-1 font-display text-3xl font-bold">Welcome, {data.full_name}</h1>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Lessons completed" value={`${data.lessons_completed} / ${data.lessons_total}`} />
        <StatCard
          label="Average quiz score"
          value={data.average_quiz_score === null ? "—" : `${data.average_quiz_score}%`}
        />
        <StatCard label="Activities finished" value={`${data.activities_completed} / ${data.activities_total}`} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-accent bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Continue learning</p>
          {data.next_lesson_id ? (
            <>
              <p className="mt-2 text-lg font-semibold">Pick up your next lesson</p>
              <Link
                href={`/lessons/${data.next_lesson_id}`}
                className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary px-5 font-semibold text-primary-ink"
              >
                Resume lesson
              </Link>
            </>
          ) : (
            <p className="mt-2 text-lg font-semibold">All lessons done. Great work!</p>
          )}
        </div>

        <div className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-lg font-semibold">Progress by topic</h2>
          <div className="mt-4 flex flex-col gap-4">
            {data.topic_progress.map((t) => {
              const pct = t.total ? Math.round((100 * t.completed) / t.total) : 0;
              return (
                <div key={t.topic}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{t.topic}</span>
                    <span className="text-muted">
                      {t.completed} / {t.total} · {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent quiz results</h2>
          <Link href="/quizzes" className="text-sm font-semibold text-primary underline">
            All quizzes
          </Link>
        </div>
        {data.recent_attempts.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No quiz results yet. Finish a lesson and take its quiz.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {data.recent_attempts.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-3">
                <span className="font-semibold">{a.quiz_title}</span>
                <span className="text-sm font-semibold">{a.percent}%</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
