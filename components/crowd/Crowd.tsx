"use client";

import { AiBadge, Btn, ModelBadge, fmt } from "@/components/ui";
import { SCORE_LABEL, type CrowdResult, type Prediction, type ScoreKey, type Suggestion } from "@/lib/types";

/* ---------- Where readers stop, line by line ---------- */

export function ReadThrough({ crowd }: { crowd: CrowdResult }) {
  const total = 500;
  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Where readers stop</h3>
        <AiBadge source={crowd.source} />
      </div>
      <p className="mt-1 text-sm text-ch-muted">Share of 500 simulated readers still reading at each line.</p>
      <ol className="mt-4 space-y-1.5">
        {crowd.lines.map((line, i) => {
          const pct = crowd.readThrough[i] ?? 0;
          const isDrop = i + 1 === crowd.dropLine && i > 0;
          return (
            <li
              key={i}
              className={`grid grid-cols-[1.5rem_minmax(0,1fr)_22%_2.75rem] items-center gap-2 rounded-md py-1 pr-1 text-sm ${isDrop ? "bg-ch-surface-2" : ""}`}
              title={`Line ${i + 1}: ${Math.round((total * pct) / 100)} of ${total} still reading`}
            >
              <span className="tabular text-right text-xs text-ch-muted">{i + 1}</span>
              <span className="truncate">{line}</span>
              <span className="h-2 rounded-full bg-ch-surface-2" aria-hidden>
                <span className="block h-full rounded-full bg-ch-accent" style={{ width: `${pct}%` }} />
              </span>
              <span className={`tabular text-right text-xs ${isDrop ? "font-semibold text-ch-ink" : "text-ch-muted"}`}>{pct}%</span>
            </li>
          );
        })}
      </ol>
      {crowd.lines.length > 1 && (
        <p className="mt-3 text-sm">
          <span className="font-semibold">Biggest drop at line {crowd.dropLine}:</span>{" "}
          <span className="text-ch-muted">
            {crowd.readThrough[crowd.dropLine - 2] ?? 100}% → {crowd.readThrough[crowd.dropLine - 1]}%
          </span>
        </p>
      )}
    </section>
  );
}

/* ---------- The crowd's reaction ---------- */

const TONE: Record<string, { label: string; cls: string }> = {
  positive: { label: "Positive", cls: "text-good" },
  negative: { label: "Critical", cls: "text-bad" },
  question: { label: "Question", cls: "text-ch-muted" },
};

export function CrowdReaction({ crowd }: { crowd: CrowdResult }) {
  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">What the crowd says</h3>
        <AiBadge source={crowd.source} />
      </div>
      <p className="mt-2 font-display text-xl leading-snug">{crowd.verdict}</p>

      <div className="mt-4">
        <p className="text-sm text-ch-muted">Who&apos;s in the crowd</p>
        <div className="mt-1.5 flex h-2.5 overflow-hidden rounded-full" aria-hidden>
          {crowd.segments.map((s, i) => (
            <span
              key={s.name}
              style={{ width: `${s.share * 100}%`, opacity: 1 - i * 0.28 }}
              className="h-full bg-ch-accent [&:not(:last-child)]:mr-0.5"
            />
          ))}
        </div>
        <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-3">
          {crowd.segments.map((s, i) => (
            <li key={s.name} className="flex gap-1.5">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-ch-accent" style={{ opacity: 1 - i * 0.28 }} />
              <span>
                <span className="font-medium">{s.name}</span> <span className="tabular text-ch-muted">{Math.round(s.share * 100)}%</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-4 divide-y divide-ch-border border-y border-ch-border">
        {crowd.comments.map((c, i) => (
          <li key={i} className="py-2.5 text-sm">
            <p>“{c.text.replace(/^“|”$/g, "")}”</p>
            <p className="mt-0.5 text-xs text-ch-muted">
              {c.persona}. <span className={TONE[c.tone]?.cls}>{TONE[c.tone]?.label}</span>, about line {c.line}.
            </p>
          </li>
        ))}
      </ul>

      {crowd.tags.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-ch-muted">Tags</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {crowd.tags.map((t) => (
              <li
                key={t.tag}
                title={t.reason}
                className={`rounded-full border px-2.5 py-0.5 text-xs ${t.verdict === "helps" ? "border-good text-good" : t.verdict === "hurts" ? "border-bad text-bad" : "border-ch-border text-ch-muted"}`}
              >
                #{t.tag}: {t.verdict}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 rounded-lg bg-ch-surface-2 px-3 py-2.5 text-sm">
        <p>
          <span className="font-semibold">Best time:</span> {crowd.bestTime.day} {crowd.bestTime.time}, {crowd.bestTime.timezone}
        </p>
        <p className="text-ch-muted">{crowd.bestTime.reason}</p>
      </div>
    </section>
  );
}

/* ---------- The prediction (plain code) ---------- */

const FACTOR_LABEL: Record<string, string> = { ...SCORE_LABEL, timing: "Timing", "your history": "Your history" };

export function PredictionCard({ prediction, after, title = "Predicted reach in 7 days" }: { prediction: Prediction; after?: Prediction; title?: string }) {
  const max = Math.max(prediction.high, prediction.baseline, after?.high ?? 0) * 1.12;
  const pos = (v: number) => `${Math.min(100, (v / max) * 100)}%`;
  const top = [...prediction.factors].filter((f) => Math.abs(f.effect) >= 0.03).sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect)).slice(0, 4);
  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        <ModelBadge />
      </div>
      <p className="mt-2 font-display text-4xl font-semibold tabular">{fmt(prediction.likely)}</p>
      <p className="text-sm text-ch-muted tabular">
        Likely range {fmt(prediction.low)} to {fmt(prediction.high)}. Your average post: {fmt(prediction.baseline)}.
      </p>
      <div className="relative mt-5 h-9" aria-hidden>
        <div className="absolute inset-x-0 top-3 h-2 rounded-full bg-ch-surface-2" />
        <div className="absolute top-3 h-2 rounded-full bg-ch-accent opacity-30" style={{ left: pos(prediction.low), width: `calc(${pos(prediction.high)} - ${pos(prediction.low)})` }} />
        <div className="absolute top-1.5 h-5 w-1 -translate-x-1/2 rounded-full bg-ch-accent" style={{ left: pos(prediction.likely) }} />
        <div className="absolute top-1 h-6 w-px -translate-x-1/2 bg-ch-muted" style={{ left: pos(prediction.baseline) }} />
        <span className="absolute top-7 -translate-x-1/2 text-[11px] text-ch-muted whitespace-nowrap" style={{ left: pos(prediction.baseline) }}>
          average
        </span>
        {after && (
          <div className="absolute top-1.5 size-5 -translate-x-1/2 rounded-full border-2 border-ch-surface bg-good" style={{ left: pos(after.likely) }} />
        )}
      </div>
      {after && (
        <p className="mt-3 text-sm">
          With the suggested opening: <span className="font-semibold tabular text-good">{fmt(after.likely)}</span>{" "}
          <span className="text-ch-muted tabular">
            ({fmt(after.low)} to {fmt(after.high)})
          </span>
        </p>
      )}
      {top.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {top.map((f) => (
            <li key={f.label} className="flex justify-between gap-2">
              <span className="text-ch-muted">{FACTOR_LABEL[f.label as ScoreKey] ?? f.label}</span>
              <span className={`tabular font-medium ${f.effect >= 0 ? "text-good" : "text-bad"}`}>
                {f.effect >= 0 ? "+" : "−"}
                {Math.round(Math.abs(f.effect) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-ch-muted">
        Computed in plain code from your own past results and the crowd&apos;s scores, never by the AI. 80% of real results should land in the range.
      </p>
    </section>
  );
}

/* ---------- Suggestions ---------- */

export function Suggestions({
  crowd,
  base,
  predictWith,
  onApply,
  applied = [],
}: {
  crowd: CrowdResult;
  base: Prediction;
  predictWith: (s: Suggestion) => Prediction;
  onApply?: (s: Suggestion) => void;
  /** ids already applied; once one rewrite is in, the others wait for a fresh crowd read */
  applied?: string[];
}) {
  const locked = applied.length > 0;
  if (!crowd.suggestions.length)
    return (
      <section className="rounded-xl border border-ch-border bg-ch-surface p-4 text-sm text-ch-muted sm:p-5">
        The crowd has no changes to suggest. Post it when the time is right.
      </section>
    );
  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Suggested changes</h3>
        <AiBadge source={crowd.source} />
      </div>
      <p className="mt-1 text-sm text-ch-muted">
        {locked
          ? "Change applied. Run the crowd again to get suggestions for the new version."
          : "You approve every change. Rewrites keep your words; nothing new is invented."}
      </p>
      <ul className="mt-3 space-y-3">
        {crowd.suggestions.map((s) => {
          const p = predictWith(s);
          const done = applied.includes(s.id);
          return (
            <li key={s.id} className="rounded-lg border border-ch-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm tabular">
                  <span className="text-ch-muted">Predicted reach </span>
                  <span className="tabular">{fmt(base.likely)} → </span>
                  <span className={p.likely > base.likely ? "font-semibold text-good" : "font-semibold"}>{fmt(p.likely)}</span>
                </p>
              </div>
              <p className="mt-1 text-sm text-ch-muted">{s.detail}</p>
              {s.rewrite && onApply && (
                <Btn size="sm" variant={done ? "channelQuiet" : "channel"} className="mt-2" disabled={locked} onClick={() => onApply(s)}>
                  {done ? "Applied" : "Apply to draft"}
                </Btn>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
