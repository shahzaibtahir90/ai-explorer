import type { ReactNode } from "react";

export default function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-lg border border-danger px-4 py-3 text-sm text-danger">
      {children}
    </p>
  );
}
