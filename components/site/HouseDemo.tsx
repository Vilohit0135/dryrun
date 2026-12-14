"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

/*
  The hero: a sample post read by 500 simulated recruiters.
  Each seat has a fixed "patience" value; a seat goes dark once the share of
  readers still reading drops below it. The same seats come back on when the
  rewritten post holds them longer, so the fix is visible seat by seat.
*/

type Version = "original" | "fixed";

const POSTS: Record<
  Version,
  {
    lines: string[];
    stillReading: number[];
    reach: { low: number; likely: number; high: number };
    verdict: string;
    comments: { who: string; text: string; tone: "pos" | "neg" }[];
  }
> = {
  original: {
    lines: [
      "Some personal news.",
      "After 14 months of applying, interviewing and learning a lot about myself,",
      "I want to share what this year taught me.",
      "I sent 212 applications and got 9 interviews.",
      "Then I changed one thing: every cover letter opened with a result.",
      "Three weeks later I had two offers.",
      "I'm joining a fintech team in Austin as a senior data analyst.",
      "If you're in the middle of a search: put the result first.",
    ],
    stillReading: [100, 78, 41, 33, 29, 26, 24, 22],
    reach: { low: 1300, likely: 1800, high: 2500 },
    verdict: "Recruiters stop reading at line 3, before they reach the result.",
    comments: [
      { who: "Tech recruiter, Series B startup", text: "Congrats! What changed?", tone: "pos" },
      { who: "Hiring manager, data team", text: "Scrolled past the intro. The 212 → 2 offers part is the story.", tone: "neg" },
    ],
  },
  fixed: {
    lines: [
      "212 applications. 9 interviews. Then two offers in three weeks.",
      "The only thing I changed: every cover letter opened with a result.",
      "Not my story. Not why I wanted the job. One number I'd moved.",
      "Before: \"I'm passionate about data and excited to apply…\"",
      "After: \"I cut monthly reporting time from 3 days to 4 hours.\"",
      "I'm joining a fintech team in Austin as a senior data analyst.",
      "If you're in the middle of a search: put the result first.",
      "What's the one number you'd lead with?",
    ],
    stillReading: [100, 91, 80, 69, 61, 55, 50, 46],
    reach: { low: 3100, likely: 4200, high: 5600 },
    verdict: "Result first: nearly half the room reads to the last line.",
    comments: [
      { who: "Tech recruiter, Series B startup", text: "Saving this for candidates I coach.", tone: "pos" },
      { who: "Hiring manager, data team", text: "Mine would be 'cut churn 8%'. Great prompt.", tone: "pos" },
    ],
  },
};

const SEAT_COUNT = 500;
const ROWS = 16;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Seat = { x: number; y: number; patience: number; delay: number };

function buildSeats(): Seat[] {
  const cx = 260;
  const cy = -36;
  const radii = Array.from({ length: ROWS }, (_, r) => 120 + r * 12.5);
  const total = radii.reduce((s, r) => s + r, 0);
  const counts = radii.map((r) => Math.round((SEAT_COUNT * r) / total));
  counts[counts.length - 1] += SEAT_COUNT - counts.reduce((s, n) => s + n, 0);
  const rand = mulberry32(20261214);
  const spread = (50 * Math.PI) / 180;
  const seats: Seat[] = [];
  radii.forEach((R, row) => {
    const n = counts[row];
    for (let i = 0; i < n; i++) {
      const theta = -spread + (2 * spread * (i + 0.5)) / n;
      seats.push({
        x: +(cx + R * Math.sin(theta)).toFixed(2),
        y: +(cy + R * Math.cos(theta)).toFixed(2),
        patience: rand() * 100,
        delay: Math.round(rand() * 320),
      });
    }
  });
  return seats;
}

const STEP_MS = 850;

export default function HouseDemo() {
  const seats = useMemo(() => buildSeats(), []);
  const [version, setVersion] = useState<Version>("original");
  const [step, setStep] = useState(-1); // -1 = house lights up, nobody reading yet
  const [playing, setPlaying] = useState(false);
  const post = POSTS[version];
  const last = post.lines.length - 1;
  const running = playing && step < last;

  const run = useCallback((v: Version) => {
    setVersion(v);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStep(reduced ? POSTS[v].lines.length - 1 : 0);
    setPlaying(!reduced);
  }, []);

  // advance one line at a time while running
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [running, step]);

  // start once, shortly after the page settles
  useEffect(() => {
    const t = setTimeout(() => run("original"), 700);
    return () => clearTimeout(t);
  }, [run]);

  const share = step < 0 ? 100 : post.stillReading[step];
  const readingNow = Math.round((SEAT_COUNT * share) / 100);
  const done = step === last;

  return (
    <div className="rounded-[20px] bg-house text-house-ink shadow-[0_30px_60px_-30px_rgba(21,25,53,0.55)] overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-4 text-sm text-house-muted">
        <span>Example dry run</span>
        <span>Audience: recruiters in tech, Austin</span>
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center">
        {/* the post, line by line */}
        <ol className="px-5 py-4 space-y-1.5 text-[0.94rem] leading-snug" aria-label="Sample post">
          {post.lines.map((line, i) => {
            const active = i === step;
            const read = step >= i;
            return (
              <li
                key={`${version}-${i}`}
                className={`grid grid-cols-[1fr_auto] gap-3 rounded-md px-2 py-1 transition-colors duration-300 ${
                  active ? "bg-house-2" : ""
                }`}
              >
                <span className={read || step < 0 ? "text-house-ink" : "text-house-muted"}>{line}</span>
                <span
                  className={`tabular text-xs self-center w-9 text-right transition-opacity duration-300 ${
                    read ? "opacity-100" : "opacity-0"
                  } ${post.stillReading[i] < 45 ? "text-[#ff9aa9]" : "text-house-muted"}`}
                >
                  {post.stillReading[i]}%
                </span>
              </li>
            );
          })}
        </ol>

        {/* the house */}
        <div className="px-4 pb-4 lg:py-4">
          <svg viewBox="0 0 520 284" className="w-full h-auto" role="img" aria-label={`${readingNow} of 500 simulated readers still reading`}>
            <rect x="170" y="8" width="180" height="6" rx="3" fill="#3b4270" />
            <text x="260" y="32" textAnchor="middle" fontSize="11" fill="#9aa0c3">
              your post
            </text>
            {seats.map((s, i) => {
              const on = s.patience < share;
              return (
                <circle
                  key={i}
                  cx={s.x}
                  cy={s.y}
                  r={4.1}
                  fill={on ? "var(--seat-on)" : "var(--seat-off)"}
                  style={{ transition: `fill 380ms ease ${s.delay}ms` }}
                />
              );
            })}
          </svg>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-4 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <div aria-live="polite">
          <p className="tabular text-house-muted text-sm">
            {step < 0 ? "500 readers seated" : `Line ${step + 1}: ${readingNow} of 500 still reading`}
          </p>
          <p className={`font-display text-xl mt-1 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
            {post.verdict}
          </p>
          <p className={`tabular text-sm mt-1 text-house-muted transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
            Predicted reach {post.reach.likely.toLocaleString("en-US")} (likely range {post.reach.low.toLocaleString("en-US")} to{" "}
            {post.reach.high.toLocaleString("en-US")})
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => run(version)}
            className="rounded-full px-4 py-2 text-sm text-house-ink ring-1 ring-white/20 hover:bg-white/10"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={() => run(version === "original" ? "fixed" : "original")}
            className="rounded-full px-4 py-2 text-sm font-medium bg-seat-on text-house hover:brightness-95"
          >
            {version === "original" ? "Try the fix" : "Back to the original"}
          </button>
        </div>
      </div>

      <ul className={`grid md:grid-cols-2 gap-px bg-white/10 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-40"}`}>
        {post.comments.map((c) => (
          <li key={c.text} className="bg-house px-5 py-3 text-sm">
            <p className="text-house-ink">“{c.text}”</p>
            <p className="text-house-muted mt-0.5">
              {c.who}
              <span className="sr-only">{c.tone === "neg" ? " (negative)" : " (positive)"}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
