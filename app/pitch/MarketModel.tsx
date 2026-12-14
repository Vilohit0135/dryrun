"use client";

import { useState } from "react";

type Key = "posters" | "paying" | "price";
type Input = { key: Key; label: string; hint: string; min: number; max: number; step: number; format: (v: number) => string };

const INPUTS: Input[] = [
  {
    key: "posters",
    label: "Regular posters in scope",
    hint: "About 1% of LinkedIn's 1.3B members post weekly (a third-party estimate), roughly 13M. Freelancers and creators add tens of millions more.",
    min: 1,
    max: 40,
    step: 0.5,
    format: (v) => `${v}M`,
  },
  {
    key: "paying",
    label: "Share paying by year 3",
    hint: "Freemium tools typically convert a few percent of active users.",
    min: 0.5,
    max: 10,
    step: 0.5,
    format: (v) => `${v}%`,
  },
  {
    key: "price",
    label: "Average price per month",
    hint: "Pro is proposed at about $29. Buffer starts at $6 a channel, Reach charges $40, Taplio $39 to $199.",
    min: 8,
    max: 99,
    step: 1,
    format: (v) => `$${v}`,
  },
];

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
function money(v: number) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${whole.format(v)}`;
}
function people(v: number) {
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  return whole.format(v);
}

/** Bottom-up: posters × share paying × price. Every default is an assumption, and the panel says so. */
export function MarketModel() {
  const [v, setV] = useState<Record<Key, number>>({ posters: 13, paying: 2, price: 29 });
  const payers = v.posters * 1e6 * (v.paying / 100);
  const arr = payers * v.price * 12;

  return (
    <div className="grid gap-8 rounded-2xl border border-rule bg-paper p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-6">
        {INPUTS.map((i) => (
          <label key={i.key} className="block">
            <span className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">{i.label}</span>
              <span className="font-display text-[1.35rem] font-semibold tabular">{i.format(v[i.key])}</span>
            </span>
            <input
              type="range"
              min={i.min}
              max={i.max}
              step={i.step}
              value={v[i.key]}
              onChange={(e) => setV((p) => ({ ...p, [i.key]: Number(e.target.value) }))}
              className="mt-2 w-full accent-cue"
              aria-describedby={`${i.key}-hint`}
            />
            <span id={`${i.key}-hint`} className="text-sm text-muted">
              {i.hint}
            </span>
          </label>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-6 rounded-xl bg-house p-6 text-house-ink">
        <dl className="space-y-5">
          <div>
            <dt className="text-house-muted">Paying users</dt>
            <dd className="font-display text-[2rem] leading-tight font-semibold tabular">{people(payers)}</dd>
          </div>
          <div>
            <dt className="text-house-muted">Annual recurring revenue</dt>
            <dd className="font-display text-[2.6rem] leading-tight font-semibold text-seat-on tabular">{money(arr)}</dd>
          </div>
        </dl>
        <p className="text-sm text-house-muted">
          Every input is an assumption to test in diligence, not sourced data. Published sizes for social media management
          software run from about $5B (software only) to $30B (broad definitions) for 2025, and none isolates pre-publish
          testing, so we size bottom-up instead.
        </p>
      </div>
    </div>
  );
}
