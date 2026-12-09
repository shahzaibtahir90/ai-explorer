"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";
import ThemeToggle from "./ThemeToggle";

export default function AppHeader() {
  const router = useRouter();

  function logout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-6 py-4">
      <Link href="/" className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-ink">
          AI
        </span>
        <span className="font-display text-lg font-semibold">AI Explorer</span>
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          type="button"
          onClick={logout}
          className="h-10 rounded-full border border-line px-4 text-sm font-semibold text-ink hover:bg-bg"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
