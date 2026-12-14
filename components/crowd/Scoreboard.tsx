"use client";

import { useState } from "react";
import AccuracyLine from "@/components/charts/AccuracyLine";
import { ModelBadge, fmt } from "@/components/ui";
import type { Scoreboard as Board, ScoredPost } from "@/lib/types";

/** The accuracy scoreboard: proof the crowd is learning this person's audience. */
export default function Scoreboard({ board, note }: { board: Board; note?: string }) {
  if (!board.posts.length)
    return (
      <section className="rounded-xl border border-ch-border bg-ch-surface p-5">
        <h3 className="font-semibold">Accuracy scoreboard</h3>
        <p className="mt-2 text-sm text-ch-muted">
          No results yet. Add the results of a published post, or import past posts, and the scoreboard starts counting.
        </p>
      </section>
    );
  const beats = board.accuracy !== null && board.baselineAccuracy !== null ? board.accuracy - board.baselineAccuracy : null;
  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Accuracy scoreboard</h3>
        <ModelBadge label="Checked against real results" />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <dt className="text-sm text-ch-muted">Accuracy now</dt>
          <dd className="font-display text-3xl font-semibold tabular">{board.accuracy}%</dd>
          <dd className="text-xs text-ch-muted">last {Math.min(8, board.posts.length)} posts</dd>
        </div>
        <div>
          <dt className="text-sm text-ch-muted">When you started</dt>
          <dd className="font-display text-3xl font-semibold tabular">{board.firstAccuracy !== null ? `${board.firstAccuracy}%` : "–"}</dd>
          <dd className="text-xs text-ch-muted">{board.firstAccuracy !== null ? "first 8 posts" : "needs 16 posts"}</dd>
        </div>
        <div>
          <dt className="text-sm text-ch-muted">Guessing your average</dt>
          <dd className="font-display text-3xl font-semibold tabular">{board.baselineAccuracy}%</dd>
          <dd className={`text-xs ${beats !== null && beats > 0 ? "text-good" : "text-ch-muted"}`}>
            {beats === null ? "" : beats > 0 ? `Dry Run is ${beats} points better` : "Dry Run isn't beating it yet"}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ch-muted">Inside the range</dt>
          <dd className="font-display text-3xl font-semibold tabular">{board.hitRate}%</dd>
          <dd className="text-xs text-ch-muted">target 80%</dd>
        </div>
      </dl>
      {board.trend.length > 2 && (
        <div className="mt-5">
          <p className="text-sm font-medium">Accuracy over time</p>
          <AccuracyLine data={board.trend} title="Rolling accuracy, last 5 posts" height={180} />
        </div>
      )}
      <div className="mt-5">
        <p className="text-sm font-medium">Predicted vs actual, recent posts</p>
        <RangeDots posts={board.posts.slice(-10)} />
      </div>
      <p className="mt-3 text-xs text-ch-muted">
        Accuracy = the smaller of predicted and actual reach divided by the larger; 100% means exact.{note ? ` ${note}` : ""}
      </p>
    </section>
  );
}

/** Each post: the predicted range as a band, the prediction as a tick, the real result as a dot. */
function RangeDots({ posts }: { posts: ScoredPost[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...posts.map((p) => Math.max(p.high, p.actual))) * 1.08;
  const rowH = 26;
  const w = 560;
  const left = 64;
  const right = 12;
  const x = (v: number) => left + (v / max) * (w - left - right);
  const h = posts.length * rowH + 24;
  const ticks = [0, max / 2, max].map((t) => Math.round(t / 100) * 100);
  const hp = hover !== null ? posts[hover] : null;
  return (
    <figure className="relative mt-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img" aria-label="Predicted range and actual reach for recent posts" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={0} y2={h - 20} stroke="var(--ch-border, var(--rule))" />
            <text x={x(t)} y={h - 6} fontSize="11" textAnchor="middle" fill="var(--ch-muted, var(--muted))" className="tabular">
              {fmt(t)}
            </text>
          </g>
        ))}
        {posts.map((p, i) => {
          const y = i * rowH + rowH / 2;
          return (
            <g key={p.id}>
              <text x={left - 8} y={y + 4} fontSize="11" textAnchor="end" fill="var(--ch-muted, var(--muted))">
                {p.label}
              </text>
              <rect x={x(p.low)} y={y - 4} width={Math.max(2, x(p.high) - x(p.low))} height={8} rx={4} fill="var(--ch-accent, var(--cue))" opacity={0.22} />
              <rect x={x(p.predicted) - 1} y={y - 7} width={2} height={14} rx={1} fill="var(--ch-accent, var(--cue))" />
              <circle cx={x(p.actual)} cy={y} r={5} fill={p.inRange ? "var(--good)" : "var(--bad)"} stroke="var(--ch-surface, var(--paper))" strokeWidth={2} />
              <rect
                x={0}
                y={y - rowH / 2}
                width={w}
                height={rowH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${p.label}: predicted ${fmt(p.predicted)}, actual ${fmt(p.actual)}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              />
            </g>
          );
        })}
      </svg>
      {hp && hover !== null && (
        <div
          className="pointer-events-none absolute right-0 z-10 rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg"
          style={{ top: `${((hover * rowH) / h) * 100}%` }}
        >
          <p className="text-white/70">{hp.label}</p>
          <p className="tabular">
            Predicted {fmt(hp.predicted)} ({fmt(hp.low)} to {fmt(hp.high)})
          </p>
          <p className="tabular font-semibold">
            Actual {fmt(hp.actual)}: {hp.accuracy}% accurate
          </p>
        </div>
      )}
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ch-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-5 rounded-full bg-ch-accent opacity-30" /> predicted range
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 bg-ch-accent" /> prediction
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full bg-good" /> actual, in range
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full bg-bad" /> actual, outside
        </span>
      </figcaption>
    </figure>
  );
}
