"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type DragEvent } from "react";
import Alert from "@/components/Alert";
import AppPage from "@/components/AppPage";
import { api } from "@/lib/api";
import type { ActivityCheck, ActivityDetail, ItemResult } from "@/lib/types";

export default function ActivityPage() {
  return (
    <AppPage>
      <ActivityView />
    </AppPage>
  );
}

function ActivityView() {
  const { id } = useParams<{ id: string }>();
  const [activity, setActivity] = useState<ActivityDetail | null>(null);
  const [placements, setPlacements] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<Record<number, ItemResult> | null>(null);
  const [allCorrect, setAllCorrect] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ActivityDetail>(`/api/activities/${id}`)
      .then(setActivity)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) return <Alert>{error}</Alert>;
  if (!activity) return <p className="text-muted">Loading...</p>;

  const pool = activity.items.filter((i) => placements[i.id] === undefined);

  function place(itemId: number, group: string) {
    setPlacements((p) => ({ ...p, [itemId]: group }));
    setSelected(null);
    setResults(null);
  }

  function unplace(itemId: number) {
    setPlacements((p) => {
      const next = { ...p };
      delete next[itemId];
      return next;
    });
    setResults(null);
  }

  function onItemClick(itemId: number) {
    if (placements[itemId] !== undefined) unplace(itemId);
    else setSelected((s) => (s === itemId ? null : itemId));
  }

  function onDragStart(e: DragEvent, itemId: number) {
    e.dataTransfer.setData("text/plain", String(itemId));
    e.dataTransfer.effectAllowed = "move";
  }

  function onDrop(e: DragEvent, group: string) {
    e.preventDefault();
    const itemId = Number(e.dataTransfer.getData("text/plain"));
    if (itemId) place(itemId, group);
  }

  async function check() {
    setChecking(true);
    setError("");
    try {
      const out = await api<ActivityCheck>(`/api/activities/${id}/check`, {
        method: "POST",
        body: JSON.stringify({
          placements: Object.entries(placements).map(([itemId, group]) => ({ item_id: Number(itemId), group })),
        }),
      });
      setResults(Object.fromEntries(out.results.map((r) => [r.item_id, r])));
      setAllCorrect(out.all_correct);
      if (out.all_correct) setActivity((a) => (a ? { ...a, completed: true } : a));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setChecking(false);
    }
  }

  function reset() {
    setPlacements({});
    setSelected(null);
    setResults(null);
    setAllCorrect(false);
  }

  const itemClass = (itemId: number) => {
    const r = results?.[itemId];
    if (!r) return "border-line bg-surface";
    return r.correct ? "border-success bg-accent/10" : "border-danger bg-danger/10";
  };

  return (
    <div className="flex flex-col gap-6">
      <nav className="text-sm text-muted">
        <Link href="/activities" className="underline">Activities</Link> / {activity.title}
      </nav>

      <header>
        <h1 className="font-display text-3xl font-bold">{activity.title}</h1>
        <p className="mt-1 text-sm text-muted">{activity.instruction}</p>
      </header>

      <section aria-label="Cards to sort" className="rounded-xl border border-line bg-surface p-5">
        <p className="text-sm font-semibold">Cards to sort ({pool.length} left)</p>
        <div className="mt-3 flex min-h-14 flex-wrap gap-3">
          {pool.map((item) => (
            <button
              key={item.id}
              type="button"
              draggable
              onDragStart={(e) => onDragStart(e, item.id)}
              onClick={() => onItemClick(item.id)}
              aria-pressed={selected === item.id}
              className={`min-h-11 rounded-lg border-2 px-4 py-2 text-left font-semibold ${
                selected === item.id ? "border-primary bg-bg" : "border-line bg-surface"
              }`}
            >
              {item.text}
            </button>
          ))}
          {pool.length === 0 && <p className="text-sm text-muted">All cards placed. Check your answers.</p>}
        </div>
        {selected !== null && (
          <p className="mt-3 text-sm text-muted">Now click a group below to place the selected card.</p>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {activity.groups.map((group) => {
          const placed = activity.items.filter((i) => placements[i.id] === group);
          return (
            <div
              key={group}
              role="group"
              aria-label={group}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, group)}
              onClick={() => selected !== null && place(selected, group)}
              className={`flex min-h-56 flex-col gap-3 rounded-xl border-2 border-dashed p-5 ${
                selected !== null ? "border-accent" : "border-line"
              }`}
            >
              <h2 className="font-display text-lg font-semibold">{group}</h2>
              {placed.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => onDragStart(e, item.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onItemClick(item.id);
                  }}
                  className={`flex min-h-11 items-center justify-between gap-3 rounded-lg border-2 px-4 py-2 text-left font-semibold ${itemClass(item.id)}`}
                >
                  <span>{item.text}</span>
                  {results?.[item.id] && (
                    <span className="text-xs">{results[item.id].correct ? "Correct" : "Not quite"}</span>
                  )}
                </button>
              ))}
              {placed.length === 0 && <p className="text-sm text-muted">Drop cards here</p>}
            </div>
          );
        })}
      </section>

      {results && (
        <section className="rounded-xl border border-line bg-surface p-5">
          {allCorrect ? (
            <p className="font-semibold text-success">All correct. Activity complete!</p>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="font-semibold">Some cards are not in the right group yet.</p>
              {activity.items
                .filter((i) => results[i.id] && !results[i.id].correct)
                .map((i) => (
                  <p key={i.id} className="text-sm text-muted">
                    <span className="font-semibold text-ink">{i.text}:</span> {results[i.id].reason}
                  </p>
                ))}
            </div>
          )}
        </section>
      )}

      {error && <Alert>{error}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={reset} className="h-11 rounded-lg border border-line px-5 font-semibold">
          Reset
        </button>
        <button
          type="button"
          onClick={check}
          disabled={Object.keys(placements).length === 0 || checking}
          className="h-11 rounded-lg bg-primary px-6 font-semibold text-primary-ink disabled:opacity-50"
        >
          {checking ? "Checking..." : "Check answers"}
        </button>
      </div>
    </div>
  );
}
