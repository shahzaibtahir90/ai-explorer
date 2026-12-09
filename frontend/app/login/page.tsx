"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { api, ApiError, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [fullName, setFullName] = useState("");
  const [grade, setGrade] = useState(7);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);
    setBusy(true);
    try {
      const path = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body =
        mode === "register"
          ? { full_name: fullName, email, password, grade }
          : { email, password };
      const out = await api<{ access_token: string }>(path, {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (mode === "register") {
        // Account created. Do not log in automatically: switch to the login tab.
        setMode("login");
        setPassword("");
        setSuccess(true);
        setMessage("Account ban gaya. Ab login karein.");
        return;
      }
      setToken(out.access_token);
      router.replace("/");
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Could not reach the server. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  const fieldClass =
    "h-11 w-full rounded-lg border border-line bg-field px-3 text-field-ink placeholder:text-muted focus:border-accent focus:outline-none";

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>

      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-ink">
              AI
            </span>
            <span className="font-display text-xl font-semibold">AI Explorer</span>
          </div>

          <h1 className="font-display text-2xl font-bold">
            {mode === "register" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {mode === "register" ? "It takes less than a minute." : "Log in to continue your lessons."}
          </p>

          <div role="tablist" aria-label="Log in or register" className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-bg p-1">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
              className={`h-9 rounded-full text-sm font-semibold ${mode === "login" ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => setMode("register")}
              className={`h-9 rounded-full text-sm font-semibold ${mode === "register" ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            {mode === "register" && (
              <>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Full name
                  <input
                    className={fieldClass}
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Grade
                  <select
                    className={fieldClass}
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value))}
                  >
                    <option value={7}>Grade 7</option>
                    <option value={8}>Grade 8</option>
                  </select>
                </label>
              </>
            )}

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Email
              <input
                className={fieldClass}
                type="email"
                placeholder="name@school.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Password
              <input
                className={fieldClass}
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              disabled={busy}
              className="h-12 rounded-lg bg-primary text-base font-semibold text-primary-ink hover:opacity-90 disabled:opacity-60"
            >
              {busy ? "Please wait..." : mode === "register" ? "Create account" : "Log in"}
            </button>
          </form>

          {message && (
            <p
              role="status"
              className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
                success ? "border-accent text-success" : "border-danger text-danger"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
