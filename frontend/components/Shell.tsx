import type { ReactNode } from "react";
import AppHeader from "./AppHeader";

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
