"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { Lesson } from "@/lib/types";

export default function LessonsPage() {
  return (
    <AppPage>
      <Lessons />
    </AppPage>
  );
}

function Lessons() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Lesson[]>("/api/lessons")
      .then(setLessons)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!lessons) return <p className="text-muted">Loading...</p>;

  const done = lessons.filter((l) => l.completed).length;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-bold">Lessons</h1>
        <p className="mt-1 text-sm text-muted">
          {done} of {lessons.length} lessons done
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {lessons.map((l, i) => (
          <Link key={l.id} href={`/lessons/${l.id}`} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 hover:border-accent">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Lesson {i + 1} · {l.topic ?? "General"} · {l.minutes} min
            </p>
            <p className="text-lg font-semibold">{l.title}</p>
            <span
              className={`mt-auto w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                l.completed ? "bg-accent/15 text-success" : "bg-bg text-muted"
              }`}
            >
              {l.completed ? "Completed" : "Not started"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
