"use client";

import { useState } from "react";

/*
  One series over time (accuracy %, or any 0–100 measure).
  Thin 2px line, recessive grid, end value labeled directly,
  crosshair + tooltip on hover/focus. No legend: one series.
*/

export type AccuracyPoint = { label: string; value: number; note?: string };

export default function AccuracyLine({
  data,
  height = 200,
  color = "var(--ch-accent, var(--cue))",
  unit = "%",
  title,
  min = 0,
  max = 100,
}: {
  data: AccuracyPoint[];
  height?: number;
  color?: string;
  unit?: string;
  title: string;
  min?: number;
  max?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 560;
  const pad = { l: 36, r: 56, t: 14, b: 26 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const n = data.length;
  const x = (i: number) => pad.l + (n <= 1 ? iw / 2 : (i * iw) / (n - 1));
  const y = (v: number) => pad.t + ih - ((v - min) / (max - min)) * ih;
  const ticks = [min, min + (max - min) / 2, max];
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const lastPt = data[n - 1];
  const h = hover != null ? data[hover] : null;

  if (!n) return null;

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={`${title}: from ${data[0].value}${unit} to ${lastPt.value}${unit}`}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke="var(--ch-border, var(--rule))" strokeWidth={1} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--ch-muted, var(--muted))" className="tabular">
              {Math.round(t)}
              {unit}
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i === 0 || i === n - 1 || (n > 8 && i === Math.floor(n / 2)) ? (
            <text key={d.label} x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--ch-muted, var(--muted))">
              {d.label}
            </text>
          ) : null,
        )}
        <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(n - 1)} cy={y(lastPt.value)} r={4} fill={color} stroke="var(--ch-surface, var(--paper))" strokeWidth={2} />
        <text x={x(n - 1) + 9} y={y(lastPt.value) + 4} fontSize="13" fontWeight={600} fill="var(--ch-ink, var(--ink))" className="tabular">
          {lastPt.value}
          {unit}
        </text>
        {h && hover != null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="var(--ch-muted, var(--muted))" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(h.value)} r={4.5} fill={color} stroke="var(--ch-surface, var(--paper))" strokeWidth={2} />
          </g>
        )}
        {/* hit targets wider than the marks */}
        {data.map((d, i) => (
          <rect
            key={`hit-${d.label}-${i}`}
            x={x(i) - iw / Math.max(n - 1, 1) / 2}
            y={pad.t}
            width={iw / Math.max(n - 1, 1)}
            height={ih}
            fill="transparent"
            tabIndex={0}
            aria-label={`${d.label}: ${d.value}${unit}`}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          />
        ))}
      </svg>
      {h && hover != null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${(x(hover) / width) * 100}%`, top: `${(y(h.value) / height) * 100}%`, marginTop: -10 }}
        >
          <div className="text-white/70">{h.label}</div>
          <div className="tabular font-semibold">
            {h.value}
            {unit}
          </div>
          {h.note && <div className="text-white/70 mt-0.5">{h.note}</div>}
        </div>
      )}
      <figcaption className="sr-only">{title}</figcaption>
    </figure>
  );
}
