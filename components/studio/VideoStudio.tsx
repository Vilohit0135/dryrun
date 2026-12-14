"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import AccuracyLine from "@/components/charts/AccuracyLine";
import { AiBadge, Btn, Notice, SparkIcon } from "@/components/ui";
import { SAMPLE_CLIP } from "@/lib/sample";

/*
  Phase 2 preview. The chat turns a plain request ("cut from 0:02 to 0:06,
  add a transition, music and text") into an edit plan: a JSON skeleton you can
  change by hand, which drives the timeline. Rendering and the chat itself are
  not enabled yet; the plan editor and timeline work.
*/

type Clip = { source: string; in: number; out: number; transitionIn?: { type: string; duration: number } };
type TextItem = { content: string; start: number; end: number; position?: string; style?: string };
type AudioItem = { track: string; start: number; volume: number; duckUnderSpeech?: boolean };
type Plan = { format: string; clips: Clip[]; text: TextItem[]; audio: AudioItem[]; captions: { enabled: boolean; style?: string } };

type Message = { role: "user" | "assistant"; text: string; example?: boolean };

const NOT_ENABLED =
  "Video editing isn't enabled yet: it's planned for phase 2, after the LinkedIn loop is proven. When it is, I'll turn a request like yours into an edit plan like the one below, which you can change before anything is rendered.";

const CHIPS = ["Cut the first 4 seconds", "Add captions with word highlight", "Put my result on screen at the start", "Make a 1:1 version for the feed"];

const t = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

function parsePlan(src: string): { plan: Plan | null; error: string | null } {
  try {
    const p = JSON.parse(src) as Plan;
    if (!Array.isArray(p.clips) || !p.clips.length) return { plan: null, error: "The plan needs at least one clip." };
    for (const c of p.clips) {
      if (typeof c.in !== "number" || typeof c.out !== "number" || c.out <= c.in) return { plan: null, error: "Each clip needs an “in” before its “out”, in seconds." };
      if (c.in < 0 || c.out > SAMPLE_CLIP.duration) return { plan: null, error: `Clip times must be between 0 and ${SAMPLE_CLIP.duration} seconds.` };
    }
    return { plan: { ...p, text: p.text ?? [], audio: p.audio ?? [], captions: p.captions ?? { enabled: false } }, error: null };
  } catch (e) {
    return { plan: null, error: `That isn't valid JSON yet: ${e instanceof Error ? e.message : "check commas and quotes"}.` };
  }
}

export default function VideoStudio({ retention, platform }: { retention: { at: number; pct: number }[]; platform: string }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "user", text: SAMPLE_CLIP.request, example: true },
    {
      role: "assistant",
      example: true,
      text: "Here's the plan: keep 0:00–0:02, cut 0:02–0:06 (the warm-up where the crowd drops), crossfade into 0:06, show your result at the top inside the safe zone until 0:02.6, music at 25% that ducks under your voice, captions on. Change anything in the plan below.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [src, setSrc] = useState(() => JSON.stringify(SAMPLE_CLIP.editPlan, null, 2));
  const [renderNote, setRenderNote] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const { plan, error } = useMemo(() => parsePlan(src), [src]);

  function send(text: string) {
    const msg = text.trim();
    if (!msg) return;
    setMessages((m) => [...m, { role: "user", text: msg }, { role: "assistant", text: NOT_ENABLED }]);
    setDraft("");
    requestAnimationFrame(() => listRef.current?.lastElementChild?.scrollIntoView({ block: "nearest" }));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(draft);
  }

  const kept = plan?.clips ?? [];
  const keptLength = kept.reduce((s, c) => s + (c.out - c.in), 0);
  const D = SAMPLE_CLIP.duration;
  const pct = (s: number) => `${(s / D) * 100}%`;
  const biggestDrop = retention.slice(1).reduce(
    (best, r, i) => (retention[i].pct - r.pct > best.drop ? { drop: retention[i].pct - r.pct, from: retention[i].at, to: r.at } : best),
    { drop: 0, from: 0, to: 0 },
  );

  return (
    <div className="space-y-5">
      <Notice>
        Preview of phase 2. The chat and rendering aren&apos;t enabled yet; the edit plan and timeline below work, so you can see the skeleton a
        request turns into and change it by hand.
      </Notice>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Timeline + crowd retention */}
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{SAMPLE_CLIP.title}</h3>
            <span className="text-sm text-ch-muted tabular">
              {D}s uploaded, {keptLength.toFixed(1)}s after edits, {plan?.format ?? "9:16"} for {platform}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">The crowd&apos;s predicted retention, original cut</p>
              <AiBadge label="AI crowd" />
            </div>
            <AccuracyLine
              data={retention.map((r) => ({ label: t(r.at), value: r.pct }))}
              unit="%"
              min={0}
              max={100}
              height={150}
              title="Predicted share still watching"
            />
            <p className="text-sm text-ch-muted">
              Biggest drop: {t(biggestDrop.from)} to {t(biggestDrop.to)}, {biggestDrop.drop} points, during the warm-up before the first result.
            </p>
          </div>

          <div className="mt-5 space-y-2 text-xs" aria-label="Timeline">
            <div className="relative h-5 text-ch-muted">
              {[0, 5, 10, 15, 20, 25, 30].map((s) => (
                <span key={s} className="absolute -translate-x-1/2 tabular" style={{ left: pct(s) }}>
                  {t(s)}
                </span>
              ))}
            </div>
            <Track label="Video">
              <div className="absolute inset-0 rounded bg-[repeating-linear-gradient(45deg,var(--ch-border)_0_5px,transparent_5px_10px)]" title="Cut" />
              {kept.map((c, i) => (
                <div
                  key={i}
                  className="absolute inset-y-0 overflow-hidden rounded bg-ch-accent px-1.5 py-1 text-ch-accent-ink"
                  style={{ left: pct(c.in), width: pct(c.out - c.in) }}
                  title={`Keep ${t(c.in)}–${t(c.out)}${c.transitionIn ? `, ${c.transitionIn.type} in` : ""}`}
                >
                  <span className="truncate">
                    {c.transitionIn ? "⟋ " : ""}
                    {t(c.in)}–{t(c.out)}
                  </span>
                </div>
              ))}
            </Track>
            <Track label="Speech">
              {SAMPLE_CLIP.transcript.map((s) => (
                <div
                  key={s.from}
                  className="absolute inset-y-0 truncate rounded border border-ch-border bg-ch-surface-2 px-1.5 py-1"
                  style={{ left: pct(s.from), width: pct(s.to - s.from) }}
                  title={s.text}
                >
                  {s.text}
                </div>
              ))}
            </Track>
            <Track label="Text">
              {(plan?.text ?? []).map((x, i) => (
                <div key={i} className="absolute inset-y-0 truncate rounded bg-ch-ink px-1.5 py-1 text-ch-surface" style={{ left: pct(x.start), width: pct(Math.max(0.5, x.end - x.start)) }} title={x.content}>
                  {x.content}
                </div>
              ))}
            </Track>
            <Track label="Audio">
              {(plan?.audio ?? []).map((a, i) => (
                <div key={i} className="absolute inset-y-0 right-0 truncate rounded bg-ch-accent-2/40 px-1.5 py-1" style={{ left: pct(a.start) }} title={a.track}>
                  {a.track.replace("library:", "")}, {Math.round(a.volume * 100)}%{a.duckUnderSpeech ? ", ducks under speech" : ""}
                </div>
              ))}
            </Track>
            <p className="text-ch-muted">
              Captions: {plan?.captions.enabled ? `on (${plan.captions.style ?? "default"})` : "off"}. Striped areas are cut.
            </p>
          </div>
        </section>

        {/* Chat */}
        <section className="flex flex-col rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">Edit by chat</h3>
            <span className="rounded-full bg-ch-surface-2 px-2.5 py-0.5 text-xs font-semibold text-ch-muted">Not enabled yet</span>
          </div>
          <ol ref={listRef} className="mt-3 max-h-80 flex-1 space-y-3 overflow-y-auto pr-1 text-sm">
            {messages.map((m, i) => (
              <li key={i} className={m.role === "user" ? "ml-8" : "mr-4"}>
                {m.example && i === 0 && <p className="mb-1 text-xs text-ch-muted">Example of what it will do</p>}
                <div className={`rounded-xl px-3 py-2 ${m.role === "user" ? "bg-ch-accent text-ch-accent-ink" : "bg-ch-surface-2"}`}>
                  {m.role === "assistant" && (
                    <span className="mb-0.5 flex items-center gap-1 text-xs font-semibold text-ai">
                      <SparkIcon /> Studio
                    </span>
                  )}
                  {m.text}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {CHIPS.map((c) => (
              <button key={c} type="button" onClick={() => send(c)} className="rounded-full border border-ch-border px-2.5 py-1 text-xs hover:border-ch-muted">
                {c}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="mt-3 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Cut from 0:02 to 0:06 and add a transition…"
              aria-label="Tell the studio what to change"
              className="min-w-0 flex-1 rounded-full border border-ch-border bg-ch-surface px-4 py-2 text-sm"
            />
            <Btn type="submit" variant="channel" size="sm" disabled={!draft.trim()}>
              Send
            </Btn>
          </form>
        </section>
      </div>

      {/* The skeleton */}
      <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Edit plan</h3>
          <span className="text-sm text-ch-muted">Change any value: the timeline above follows.</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <textarea
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            spellCheck={false}
            rows={18}
            aria-label="Edit plan as JSON"
            className="w-full rounded-lg border border-ch-border bg-ch-surface-2 p-3 font-mono text-xs leading-relaxed"
          />
          <div className="space-y-3 text-sm">
            {error ? (
              <Notice tone="error">{error}</Notice>
            ) : (
              <Notice tone="good">
                Valid plan: {plan?.clips.length} clip{plan?.clips.length === 1 ? "" : "s"}, {plan?.text.length} text overlay
                {plan?.text.length === 1 ? "" : "s"}, {plan?.audio.length} audio track{plan?.audio.length === 1 ? "" : "s"}, captions{" "}
                {plan?.captions.enabled ? "on" : "off"}.
              </Notice>
            )}
            <dl className="space-y-2 text-ch-muted">
              <div>
                <dt className="font-semibold text-ch-ink">clips</dt>
                <dd>What to keep, in order, in seconds of the upload. A transitionIn blends from the clip before.</dd>
              </div>
              <div>
                <dt className="font-semibold text-ch-ink">text</dt>
                <dd>On-screen text with start and end times; position keeps it clear of the platform&apos;s buttons.</dd>
              </div>
              <div>
                <dt className="font-semibold text-ch-ink">audio</dt>
                <dd>Music or sound, its volume, and whether it dips under speech.</dd>
              </div>
            </dl>
            <Btn variant="channel" onClick={() => setRenderNote(true)} disabled={Boolean(error)}>
              Render video
            </Btn>
            {renderNote && <Notice>Rendering isn&apos;t enabled yet. In phase 2 this plan renders on the server and goes to the crowd for a second read before you post.</Notice>}
          </div>
        </div>
      </section>
    </div>
  );
}

function Track({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-2">
      <span className="text-ch-muted">{label}</span>
      <div className="relative h-7">{children}</div>
    </div>
  );
}
