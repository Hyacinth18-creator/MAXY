"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Check, KeyRound, X } from "lucide-react";

export type AuthMode = "sign-in" | "sign-up";

type DemoAccount = {
  name: string;
  email: string;
  password: string;
  role: string;
};

export const demoAccounts: DemoAccount[] = [
  {
    name: "Alex Kimani",
    email: "owner@demo.aigrowth",
    password: "demo1234",
    role: "Business Owner",
  },
  {
    name: "Sarah Njeri",
    email: "sales@demo.aigrowth",
    password: "demo1234",
    role: "Sales Manager",
  },
  {
    name: "David Mwangi",
    email: "creative@demo.aigrowth",
    password: "demo1234",
    role: "Creative Designer",
  },
];

export function AuthPane({
  mode: initialMode,
  onClose,
}: {
  mode: AuthMode;
  onClose: () => void;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  function completeDemoSession(sessionName: string, sessionEmail: string, role: string) {
    localStorage.setItem(
      "aigrowth-demo-session",
      JSON.stringify({
        name: sessionName,
        email: sessionEmail,
        role,
        isDemo: true,
      }),
    );
    router.push("/overview");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (mode === "sign-up") {
      if (!name.trim()) {
        setError("Enter your name to create the demo workspace.");
        return;
      }
      if (password.length < 8) {
        setError("Use at least 8 characters for the demo password.");
        return;
      }
      completeDemoSession(name.trim(), email.trim(), "Business Owner");
      return;
    }

    const account = demoAccounts.find(
      (item) =>
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.password === password,
    );

    if (!account) {
      setError("Use one of the demo accounts below or enter the matching credentials.");
      return;
    }
    completeDemoSession(account.name, account.email, account.role);
  }

  function useDemoAccount(account: DemoAccount) {
    setMode("sign-in");
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  }

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={mode === "sign-in" ? "Sign in" : "Create account"}>
      <button
        type="button"
        aria-label="Close authentication pane"
        className="absolute inset-0 h-full w-full bg-slate-950/25 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col overflow-y-auto bg-white shadow-2xl animate-slide-in">
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <a href="/" className="flex items-center gap-2 font-semibold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Building2 className="h-4 w-4" />
            </span>
            AI Growth
          </a>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 px-6 py-8 sm:px-10">
          <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("sign-in");
                setError("");
              }}
              className={`h-9 rounded-md text-sm font-medium ${mode === "sign-in" ? "bg-white text-ink shadow-sm" : "text-secondary"}`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("sign-up");
                setError("");
              }}
              className={`h-9 rounded-md text-sm font-medium ${mode === "sign-up" ? "bg-white text-ink shadow-sm" : "text-secondary"}`}
            >
              Create account
            </button>
          </div>

          <div className="mt-8">
            <p className="text-sm font-semibold text-primary">
              {mode === "sign-in" ? "Welcome back" : "Create your workspace"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {mode === "sign-in" ? "Sign in to AI Growth" : "Start growing"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-secondary">
              {mode === "sign-in"
                ? "Use a demo account to explore the complete workspace."
                : "Create a demo workspace and enter the dashboard immediately."}
            </p>
          </div>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "sign-up" && (
              <label className="block text-sm font-medium text-ink">
                Your name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                  placeholder="Alex Kimani"
                />
              </label>
            )}
            <label className="block text-sm font-medium text-ink">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                placeholder="owner@demo.aigrowth"
              />
            </label>
            <label className="block text-sm font-medium text-ink">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={mode === "sign-up" ? 8 : undefined}
                autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                placeholder="••••••••"
              />
            </label>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}

            <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-white hover:bg-[#244BE0]">
              {mode === "sign-in" ? "Sign in to demo" : "Create demo workspace"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {mode === "sign-in" && (
            <div className="mt-8">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
                <KeyRound className="h-4 w-4" />
                Demo accounts
              </div>
              <div className="mt-3 space-y-2">
                {demoAccounts.map((account) => (
                  <button
                    type="button"
                    key={account.email}
                    onClick={() => useDemoAccount(account)}
                    className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-3 text-left hover:border-primary/40 hover:bg-[#F7F9FF]"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">{account.name}</p>
                      <p className="mt-0.5 text-xs text-secondary">{account.role} · {account.email}</p>
                    </div>
                    <Check className="h-4 w-4 text-primary" />
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-secondary">All demo passwords: <strong>demo1234</strong></p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
