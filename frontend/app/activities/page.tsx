"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { ActivityListItem } from "@/lib/types";

export default function ActivitiesPage() {
  return (
    <AppPage>
      <Activities />
    </AppPage>
  );
}

function Activities() {
  const [items, setItems] = useState<ActivityListItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ActivityListItem[]>("/api/activities")
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!items) return <p className="text-muted">Loading...</p>;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-bold">Activities</h1>
        <p className="mt-1 text-sm text-muted">Sort the cards by dragging them, or select a card and click a group.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((a) => (
          <Link key={a.id} href={`/activities/${a.id}`} className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-5 hover:border-accent">
            <div className="flex items-center justify-between">
              <p className="text-lg font-semibold">{a.title}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.completed ? "bg-accent/15 text-success" : "bg-bg text-muted"}`}>
                {a.completed ? "Completed" : "Not started"}
              </span>
            </div>
            <p className="text-sm text-muted">
              {a.instruction} · {a.item_count} cards
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
