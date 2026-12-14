"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CHANNELS, themeVars, type Channel, type ChannelId } from "@/lib/channels";

export type HubCard = {
  id: ChannelId;
  /** handle or account name, or a call to connect */
  subtitle: string;
  connected: boolean;
  /** false: shown, but can't be opened here */
  available: boolean;
  unavailableNote?: ReactNode;
  stats?: { label: string; value: string }[];
  next?: string;
};

export function ChannelMark({ channel, className = "size-9" }: { channel: Channel; className?: string }) {
  const t = channel.theme;
  return (
    <span
      aria-hidden
      className={`grid ${className} shrink-0 place-items-center rounded-xl text-sm font-bold`}
      style={{ background: t.gradient ?? t.accent, color: t.accentInk }}
    >
      {channel.name === "X" ? "X" : channel.name.slice(0, 2)}
    </span>
  );
}

/**
 * Every channel on one board. Opening a channel swaps the whole view into that
 * platform's own palette, so a connected account feels like home.
 */
export default function ChannelHub({
  cards,
  active,
  onOpen,
  render,
}: {
  cards: HubCard[];
  active: ChannelId | null;
  onOpen: (id: ChannelId | null) => void;
  render: (id: ChannelId) => ReactNode;
}) {
  const channel = active ? CHANNELS.find((c) => c.id === active) : undefined;

  if (!channel) {
    return (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const ch = CHANNELS.find((c) => c.id === card.id)!;
          const t = ch.theme;
          const body = (
            <>
              <span className="flex items-center gap-3">
                <ChannelMark channel={ch} />
                <span className="min-w-0">
                  <span className="block font-display text-lg font-semibold">{ch.name}</span>
                  <span className="block truncate text-sm" style={{ color: t.muted }}>
                    {card.subtitle}
                  </span>
                </span>
                <span
                  className="ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold"
                  style={
                    card.connected
                      ? { background: t.accent, color: t.accentInk }
                      : { background: t.surface2, color: t.muted }
                  }
                >
                  {!card.available ? "Not available yet" : card.connected ? (ch.status === "live" ? "Live" : "Connected") : "Not connected"}
                </span>
              </span>
              {card.stats && (
                <span className="mt-4 grid grid-cols-3 gap-2">
                  {card.stats.map((s) => (
                    <span key={s.label}>
                      <span className="block text-xs" style={{ color: t.muted }}>
                        {s.label}
                      </span>
                      <span className="block font-display text-xl font-semibold tabular">{s.value}</span>
                    </span>
                  ))}
                </span>
              )}
              {card.next && (
                <span className="mt-3 block text-sm" style={{ color: t.muted }}>
                  Next: {card.next}
                </span>
              )}
              {!card.available && card.unavailableNote && (
                <span className="mt-3 block text-sm" style={{ color: t.muted }}>
                  {card.unavailableNote}
                </span>
              )}
              {card.available && (
                <span className="mt-4 block text-sm font-semibold" style={{ color: t.scheme === "dark" ? t.accent2 ?? t.accent : t.accent }}>
                  {card.connected ? `Open ${ch.name}` : `Connect ${ch.name}`}
                </span>
              )}
            </>
          );
          const style = { background: t.surface, color: t.ink, borderColor: t.border };
          return (
            <li key={card.id}>
              {card.available ? (
                <button
                  type="button"
                  onClick={() => onOpen(card.id)}
                  className="block h-full w-full rounded-2xl border p-5 text-left transition-shadow hover:shadow-lg"
                  style={style}
                >
                  {body}
                </button>
              ) : (
                <div className="h-full rounded-2xl border p-5 opacity-75" style={style}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div style={themeVars(channel.theme)} className="overflow-hidden rounded-2xl border border-ch-border bg-ch-bg text-ch-ink">
      <div className="flex flex-wrap items-center gap-2 border-b border-ch-border bg-ch-surface px-3 py-2 sm:px-4">
        <button type="button" onClick={() => onOpen(null)} className="rounded-full px-3 py-1.5 text-sm font-medium text-ch-muted hover:text-ch-ink">
          ← All channels
        </button>
        <nav aria-label="Channels" className="flex flex-wrap gap-1">
          {cards
            .filter((c) => c.available)
            .map((c) => {
              const ch = CHANNELS.find((x) => x.id === c.id)!;
              const on = c.id === channel.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  onClick={() => onOpen(c.id)}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium ${on ? "bg-ch-accent text-ch-accent-ink" : "text-ch-muted hover:bg-ch-surface-2 hover:text-ch-ink"}`}
                >
                  {ch.name}
                </button>
              );
            })}
        </nav>
      </div>
      <div className="p-3 sm:p-5">{render(channel.id)}</div>
    </div>
  );
}

export function SubTabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-1 rounded-full bg-ch-surface p-1 ring-1 ring-ch-border w-fit">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={t.id === value}
          onClick={() => onChange(t.id)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${t.id === value ? "bg-ch-accent text-ch-accent-ink" : "text-ch-muted hover:text-ch-ink"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function ChannelHeader({
  channel,
  title,
  subtitle,
  right,
}: {
  channel: Channel;
  title: string;
  subtitle: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ChannelMark channel={channel} className="size-12" />
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-semibold">{title}</h2>
        <p className="text-sm text-ch-muted">{subtitle}</p>
      </div>
      {right && <div className="ml-auto flex flex-wrap items-center gap-2">{right}</div>}
    </div>
  );
}

export function UnavailableLink() {
  return (
    <>
      Not in the proof of concept yet. See how it will look in the{" "}
      <Link href="/example" className="underline underline-offset-2">
        example dashboard
      </Link>
      .
    </>
  );
}
