"use client";

import Link from "next/link";
import { useEffect, useState, type ButtonHTMLAttributes, type ComponentProps, type ReactNode } from "react";
import type { AiSource } from "@/lib/types";

type Variant = "primary" | "secondary" | "quiet" | "channel" | "channelQuiet" | "light" | "outlineLight";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-cue text-white hover:bg-cue-hover border border-cue",
  secondary: "bg-paper text-ink border border-rule hover:border-ink-2",
  quiet: "text-ink underline underline-offset-4 decoration-rule hover:decoration-ink px-0!",
  channel: "bg-ch-accent text-ch-accent-ink border border-ch-accent hover:brightness-95",
  channelQuiet: "bg-ch-surface text-ch-ink border border-ch-border hover:border-ch-muted",
  light: "bg-seat-on text-house border border-seat-on hover:brightness-95",
  outlineLight: "border border-white/40 text-white hover:bg-white/10",
};

export function buttonClass(variant: Variant = "primary", size: "md" | "sm" = "md") {
  return [
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
    size === "md" ? "px-5 py-2.5 text-[0.95rem]" : "px-3.5 py-1.5 text-sm",
    VARIANTS[variant],
  ].join(" ");
}

export function Btn({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "md" | "sm" }) {
  return <button type="button" className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "sm" }) {
  return <Link className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

export function SparkIcon({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="currentColor">
      <path d="M8 0.8l1.5 4.6 4.7 1.6-4.7 1.6L8 13.2 6.5 8.6 1.8 7l4.7-1.6zM13.2 10.6l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" />
    </svg>
  );
}

/** Marks anything the AI produced. Every AI output in the product carries one. */
export function AiBadge({ label = "AI crowd", source }: { label?: string; source?: AiSource }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ai-bg px-2 py-0.5 text-xs font-semibold text-ai">
      <SparkIcon />
      {label}
      {source && <span className="font-normal opacity-80">({source === "claude" ? "Claude" : "offline"})</span>}
    </span>
  );
}

/** Marks numbers that come from plain code, not AI. */
export function ModelBadge({ label = "Your model" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ch-surface-2 px-2 py-0.5 text-xs font-semibold text-ch-ink">
      <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
        <path d="M2 13h12M4 10.5v2.5M8 6v7M12 3v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>
      {label}
    </span>
  );
}

export type Status = { claude: boolean; linkedin: boolean };

/** Asks the server once whether Claude and LinkedIn are set up. */
export function useStatus(): Status | null {
  const [status, setStatus] = useState<Status | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: Status) => live && setStatus(d))
      .catch(() => live && setStatus({ claude: false, linkedin: false }));
    return () => {
      live = false;
    };
  }, []);
  return status;
}

export function AiStatus() {
  const s = useStatus();
  if (!s) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${s.claude ? "bg-ai-bg text-ai" : "bg-ch-surface-2 text-ch-muted"}`}
      title={s.claude ? "The crowd runs on Claude" : "No Claude key on this server: the crowd runs offline with built-in rules"}
    >
      <SparkIcon />
      {s.claude ? "Crowd: Claude connected" : "Crowd: offline mode"}
    </span>
  );
}

export async function postJson<T>(url: string, body: unknown): Promise<T & { notice?: string }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string; notice?: string };
  if (!res.ok || data.error) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "error" | "good" }) {
  const cls = tone === "error" ? "bg-[#fdecef] text-bad" : tone === "good" ? "bg-[#e8f6ee] text-good" : "bg-ch-surface-2 text-ch-muted";
  return <p className={`rounded-lg px-3 py-2 text-sm ${cls}`}>{children}</p>;
}

export function Spinner() {
  return <span aria-hidden className="inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />;
}

export { fmt } from "@/lib/format";
