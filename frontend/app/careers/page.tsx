"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { Career, Lesson } from "@/lib/types";

export default function CareersPage() {
  return (
    <AppPage>
      <Careers />
    </AppPage>
  );
}

function Careers() {
  const [careers, setCareers] = useState<Career[] | null>(null);
  const [ethics, setEthics] = useState<Lesson[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Career[]>("/api/careers")
      .then(setCareers)
      .catch((e: Error) => setError(e.message));
    api<Lesson[]>("/api/lessons")
      .then((all) => setEthics(all.filter((l) => l.topic === "Responsible AI")))
      .catch(() => {});
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!careers) return <p className="text-muted">Loading...</p>;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-6">
        <header>
          <h1 className="font-display text-3xl font-bold">AI Careers</h1>
          <p className="mt-1 text-sm text-muted">Find out what each job does and the skills it needs.</p>
        </header>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {careers.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
              <p className="text-lg font-semibold">{c.name}</p>
              <p className="text-sm text-muted">{c.description}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                {c.skills.map((s) => (
                  <span key={s} className="rounded-full bg-bg px-3 py-1 text-xs font-semibold">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <header>
          <h2 className="font-display text-2xl font-bold">Using AI Responsibly</h2>
          <p className="mt-1 text-sm text-muted">Short lessons on staying safe and fair with AI.</p>
        </header>
        {ethics.length === 0 ? (
          <p className="text-sm text-muted">Responsible AI lessons are coming soon.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ethics.map((l) => (
              <Link key={l.id} href={`/lessons/${l.id}`} className="rounded-xl border border-line bg-surface p-5 hover:border-accent">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{l.minutes} min</p>
                <p className="mt-2 text-lg font-semibold">{l.title}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
