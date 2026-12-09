"use client";

import type { ReactNode } from "react";
import AppShell from "./AppShell";
import RequireAuth from "./RequireAuth";

// Every logged-in page uses this: checks the session, then draws the sidebar layout.
export default function AppPage({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}
