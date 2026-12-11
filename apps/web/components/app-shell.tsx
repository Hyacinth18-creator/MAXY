"use client";

import type { FormEvent, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { requestAi } from "@/lib/ai/client";
import { isLocalPreviewEnabled } from "@/lib/local-preview";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  CalendarDays,
  ChevronDown,
  CreditCard,
  FileText,
  Inbox,
  LayoutDashboard,
  Megaphone,
  Menu,
  Palette,
  Plug,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/overview", icon: LayoutDashboard },
  { label: "MAXY Assistant", href: "/assistant", icon: Bot },
  { label: "Business Intelligence", href: "/intelligence", icon: BarChart3 },
  { label: "Discover Customers", href: "/discover", icon: Search },
  { label: "Leads & CRM", href: "/crm", icon: Users },
  { label: "Email & Inbox", href: "/inbox", icon: Inbox },
  { label: "Meetings", href: "/meetings", icon: CalendarDays },
  { label: "Creative Studio", href: "/creative", icon: Palette },
  { label: "Brand Library", href: "/brand", icon: Palette },
  { label: "Campaigns", href: "/campaigns", icon: Megaphone },
  { label: "Content Studio", href: "/content", icon: Sparkles },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Integrations", href: "/integrations", icon: Plug },
  { label: "Billing", href: "/billing", icon: CreditCard },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [session, setSession] = useState<{ name: string; role: string } | null>(null);
  const [signOutError, setSignOutError] = useState("");
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("");
  const [assistantError, setAssistantError] = useState("");
  const [assistantBusy, setAssistantBusy] = useState(false);

  useEffect(() => {
    if (isLocalPreviewEnabled() || !isSupabaseConfigured()) return;
    let active = true;
    void createSupabaseBrowserClient().auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setSignOutError(error.message);
        return;
      }
      if (data.user) {
        setSession({
          name:
            (typeof data.user.user_metadata?.name === "string" &&
              data.user.user_metadata.name) ||
            data.user.email ||
            "Workspace member",
          role: "Workspace member",
        });
      } else {
        setSession(null);
      }
    }).catch((error: unknown) => {
      if (active) {
        setSignOutError(error instanceof Error ? error.message : "Unable to load your session.");
      }
    });

    return () => {
      active = false;
    };
  }, []);

  async function signOut() {
    setSignOutError("");
    try {
      if (!isLocalPreviewEnabled() && isSupabaseConfigured()) {
        const { error } = await createSupabaseBrowserClient().auth.signOut();
        if (error) {
          setSignOutError(error.message);
          return;
        }
      }
      router.push("/");
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    }
  }

  async function askAssistant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = assistantPrompt.trim();
    if (!question) return;

    setAssistantError("");
    setAssistantBusy(true);
    try {
      setAssistantAnswer(await requestAi("assistant", { question }));
      setAssistantPrompt("");
    } catch (error) {
      setAssistantError(
        error instanceof Error ? error.message : "Unable to get an AI response.",
      );
    } finally {
      setAssistantBusy(false);
    }
  }

  const sidebar = (
    <>
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <a href="/overview" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink">MAXY</span>
        </a>
        <button
          type="button"
          aria-label="Close navigation"
          className="md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <button
        type="button"
        className="mx-3 mt-3 flex w-[calc(100%-1.5rem)] items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
      >
        <span className="flex items-center gap-2 truncate">
          <Building2 className="h-4 w-4 text-secondary" />
          Business workspace
        </span>
        <ChevronDown className="h-4 w-4 text-secondary" />
      </button>
      <nav aria-label="Main navigation" className="mt-3 space-y-0.5 px-3 pb-24">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-[#e2f2e9] font-medium text-primary"
                  : "text-slate-600 hover:bg-slate-50 hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-white md:block">
        {sidebar}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            aria-label="Close navigation overlay"
            className="absolute inset-0 bg-slate-900/20"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-border bg-white">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-secondary sm:flex">
              <Search className="h-4 w-4" />
              <span>Search workspace</span>
              <kbd className="ml-8 rounded border border-border bg-white px-1.5 text-xs">⌘ K</kbd>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isLocalPreviewEnabled() && (
              <span className="hidden rounded-full bg-[#f8ecd0] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#805c14] sm:inline">
                Local preview · browser-only
              </span>
            )}
            {signOutError && (
              <span role="alert" className="max-w-48 text-xs text-danger">{signOutError}</span>
            )}
            <button
              type="button"
              aria-label="Open AI assistant"
              onClick={() => setAssistantOpen((open) => !open)}
              className="flex h-9 items-center gap-2 rounded-lg border border-[#ead7a6] bg-[#fcf5e4] px-3 text-sm font-medium text-[#805c14]"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
            <button type="button" aria-label="Notifications" className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary hover:bg-slate-50">
              <Bell className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={signOut}
              title={isLocalPreviewEnabled() ? "Exit local preview" : session ? `${session.name} · ${session.role} — Sign out` : "Sign out"}
              aria-label={isLocalPreviewEnabled() ? "Exit local preview" : "Sign out"}
              className="flex h-9 min-w-9 items-center justify-center rounded-full bg-navy px-2 text-xs font-semibold text-white"
            >
              {session?.name
                ? session.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()
                : "AK"}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] p-4 md:p-6">{children}</main>
      </div>

      {assistantOpen && (
        <aside className="fixed bottom-4 right-4 z-50 flex h-[520px] w-[calc(100%-2rem)] max-w-sm flex-col rounded-card border border-border bg-white shadow-xl">
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-ai-accent" />
              MAXY Assistant
            </div>
            <button type="button" aria-label="Close assistant" onClick={() => setAssistantOpen(false)}>
              <X className="h-4 w-4 text-secondary" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-sm text-secondary">Ask Gemini about your workspace, prospects or next steps.</p>
            {assistantAnswer && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ink">{assistantAnswer}</p>}
            {assistantError && <p role="alert" className="mt-4 text-sm text-danger">{assistantError}</p>}
            {assistantBusy && <p role="status" className="mt-4 text-sm text-secondary">Gemini is thinking…</p>}
          </div>
          <form className="border-t border-border p-3" onSubmit={askAssistant}>
            <div className="flex gap-2">
              <input
                aria-label="Assistant message"
                value={assistantPrompt}
                onChange={(event) => setAssistantPrompt(event.target.value)}
                placeholder="Ask AI…"
                className="h-10 min-w-0 flex-1 rounded-lg border border-border px-3 text-sm"
              />
              <button
                type="submit"
                disabled={assistantBusy || !assistantPrompt.trim()}
                className="rounded-lg bg-primary px-3 text-sm font-medium text-white disabled:opacity-50"
              >
                Send
              </button>
            </div>
            <p className="mt-2 text-xs text-secondary">A limited workspace summary and your question are sent to Google Gemini.</p>
          </form>
        </aside>
      )}
    </div>
  );
}
