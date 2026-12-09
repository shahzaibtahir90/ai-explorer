"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { clearToken } from "@/lib/api";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/lessons", label: "Lessons" },
  { href: "/activities", label: "Activities" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/careers", label: "Careers and Ethics" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col gap-1 border-r border-line bg-surface p-4">
        <Link href="/" className="mb-6 flex items-center gap-3 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-ink">
            AI
          </span>
          <span className="font-display text-lg font-semibold">AI Explorer</span>
        </Link>

        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                active ? "bg-primary text-primary-ink" : "text-ink hover:bg-bg"
              }`}
            >
              {item.label}
            </Link>
          );
        })}

        <div className="mt-auto flex flex-col gap-2 border-t border-line pt-4">
          <ThemeToggle />
          <button
            type="button"
            onClick={logout}
            className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-muted hover:bg-bg"
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-8 py-8">{children}</main>
    </div>
  );
}
