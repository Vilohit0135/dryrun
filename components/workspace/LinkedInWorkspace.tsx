"use client";

import { useMemo, useState, type ReactNode } from "react";
import LinkedInPreview from "@/components/crowd/LinkedInPreview";
import { CrowdReaction, PredictionCard, ReadThrough, Suggestions } from "@/components/crowd/Crowd";
import { Btn, Notice, Spinner, postJson } from "@/components/ui";
import { applyScoreChange, predict, timingOf } from "@/lib/model";
import type { CrowdResult, ModelState, Prediction, Scores, Suggestion } from "@/lib/types";
import { formatWhen, nextOccurrence, toLocalInput } from "@/lib/when";

const LIMIT = 3000;

export type PublishRequest = {
  text: string;
  audience: string;
  crowd: CrowdResult;
  scores: Scores;
  prediction: Prediction;
  /** ISO time to publish, or null for now */
  publishAt: string | null;
};

type Props = {
  author: { name: string; headline: string; initials: string; picture?: string };
  model: { state: ModelState; baseline: number };
  audiences: string[];
  initialText?: string;
  initialAudience?: string;
  initialCrowd?: CrowdResult;
  /** datetime-local value to start the scheduler at */
  initialWhen?: string;
  /** Publish (or pretend to, in the example). Resolve with the message to show. */
  onPublish: (req: PublishRequest) => Promise<string>;
  /** Shown under the post buttons */
  publishNote?: ReactNode;
  publishDisabled?: string;
};

/**
 * Write → crowd → prediction → suggestions → post or schedule.
 * The crowd (AI or offline) gives scores and reasons; the prediction is plain
 * code over this user's calibrated model.
 */
export default function LinkedInWorkspace({
  author,
  model,
  audiences,
  initialText = "",
  initialAudience,
  initialCrowd,
  initialWhen = "",
  onPublish,
  publishNote,
  publishDisabled,
}: Props) {
  const [text, setText] = useState(initialText);
  const [audience, setAudience] = useState(initialAudience ?? audiences[0] ?? "");
  const [customAudience, setCustomAudience] = useState("");
  const [crowd, setCrowd] = useState<CrowdResult | null>(initialCrowd ?? null);
  const [scores, setScores] = useState<Scores | null>(initialCrowd?.scores ?? null);
  const [crowdText, setCrowdText] = useState(initialCrowd ? initialText : "");
  const [applied, setApplied] = useState<string[]>([]);
  const adjusted = applied.length > 0;
  const [when, setWhen] = useState(initialWhen);
  const [busy, setBusy] = useState<"crowd" | "post" | "schedule" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const reader = audience === "__custom" ? customAudience.trim() : audience;
  const stale = crowd !== null && text.trim() !== crowdText.trim();

  const timing = useMemo(() => (when ? timingOf(new Date(when)) : undefined), [when]);
  const prediction = useMemo(
    () => (scores ? predict(scores, model.state, model.baseline, timing) : null),
    [scores, model.state, model.baseline, timing],
  );

  async function runCrowd() {
    setError(null);
    setNotice(null);
    setDone(null);
    if (!text.trim()) return setError("Write a draft first.");
    if (!reader) return setError("Describe who's reading.");
    setBusy("crowd");
    try {
      const res = await postJson<CrowdResult>("/api/crowd", { text, audience: reader, platform: "linkedin" });
      setCrowd(res);
      setScores(res.scores);
      setCrowdText(text);
      setApplied([]);
      if (res.notice) setNotice(res.notice);
      if (!when) setWhen(toLocalInput(nextOccurrence(res.bestTime.day, res.bestTime.time, new Date())));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The crowd couldn't read this draft. Try again.");
    } finally {
      setBusy(null);
    }
  }

  function apply(s: Suggestion) {
    if (!s.rewrite || !scores) return;
    setText(s.rewrite);
    setCrowdText(s.rewrite);
    setScores(applyScoreChange(scores, s.scoreChange));
    setApplied([s.id]);
  }

  async function publish(kind: "post" | "schedule") {
    if (!crowd || !scores || !prediction) return;
    setError(null);
    setDone(null);
    let publishAt: string | null = null;
    if (kind === "schedule") {
      const at = when ? new Date(when) : null;
      if (!at || Number.isNaN(at.getTime())) return setError("Pick a date and time to schedule it.");
      if (at.getTime() < Date.now() + 60_000) return setError("Pick a time at least a minute from now.");
      publishAt = at.toISOString();
    }
    setBusy(kind);
    try {
      const msg = await onPublish({ text, audience: reader, crowd, scores, prediction, publishAt });
      setDone(msg);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't go through. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Composer */}
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <h3 className="font-semibold">Draft</h3>
          <label className="mt-3 block text-sm">
            <span className="text-ch-muted">Who&apos;s reading</span>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2"
            >
              {audiences.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
              <option value="__custom">Someone else…</option>
            </select>
          </label>
          {audience === "__custom" && (
            <input
              value={customAudience}
              onChange={(e) => setCustomAudience(e.target.value)}
              maxLength={200}
              placeholder="For example: hiring managers at fintech startups in New York"
              aria-label="Describe the audience"
              className="mt-2 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2 text-sm"
            />
          )}
          <label className="mt-3 block text-sm">
            <span className="text-ch-muted">Post</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={11}
              maxLength={LIMIT}
              placeholder="Write your post the way you'd publish it."
              className="mt-1 w-full resize-y rounded-lg border border-ch-border bg-ch-surface px-3 py-2 text-[0.95rem] leading-relaxed"
            />
          </label>
          <div className="mt-1 flex items-center justify-between text-xs text-ch-muted">
            <span>{stale ? "Changed since the crowd read it." : crowd ? "The crowd has read this version." : " "}</span>
            <span className="tabular">
              {text.length.toLocaleString("en-US")} / {LIMIT.toLocaleString("en-US")}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Btn variant="channel" onClick={runCrowd} disabled={busy !== null}>
              {busy === "crowd" && <Spinner />}
              {busy === "crowd" ? "500 readers are reading…" : crowd ? "Run the crowd again" : "Run the crowd"}
            </Btn>
          </div>
          <div className="mt-3 space-y-2">
            {error && <Notice tone="error">{error}</Notice>}
            {notice && <Notice>{notice}</Notice>}
            {adjusted && !stale && (
              <Notice>The prediction includes the change you applied. Run the crowd again to have it re-read the new version.</Notice>
            )}
          </div>
        </section>

        {/* Exact preview */}
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <h3 className="font-semibold">How it will look on LinkedIn</h3>
          <div className="mt-3">
            <LinkedInPreview text={text || "Your post will appear here."} {...author} />
          </div>
        </section>
      </div>

      {crowd && scores && prediction ? (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ReadThrough crowd={crowd} />
            <CrowdReaction crowd={crowd} />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <PredictionCard prediction={prediction} />
              <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
                <h3 className="font-semibold">Post or schedule</h3>
                <label className="mt-3 block text-sm">
                  <span className="text-ch-muted">
                    When (your time). The crowd suggests {crowd.bestTime.day} {crowd.bestTime.time}.
                  </span>
                  <input
                    type="datetime-local"
                    value={when}
                    onChange={(e) => setWhen(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2"
                  />
                </label>
                <p className="mt-1 text-xs text-ch-muted">The time changes the prediction: weekday mornings help, late nights cost reach.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Btn variant="channel" onClick={() => publish("schedule")} disabled={busy !== null || stale || Boolean(publishDisabled)}>
                    {busy === "schedule" && <Spinner />}
                    {when ? `Schedule for ${formatWhen(when)}` : "Schedule"}
                  </Btn>
                  <Btn variant="channelQuiet" onClick={() => publish("post")} disabled={busy !== null || stale || Boolean(publishDisabled)}>
                    {busy === "post" && <Spinner />}
                    Post now
                  </Btn>
                </div>
                <div className="mt-3 space-y-2">
                  {stale && <Notice>You&apos;ve edited the draft. Run the crowd again before posting, so the prediction matches what goes out.</Notice>}
                  {publishDisabled && <Notice>{publishDisabled}</Notice>}
                  {done && <Notice tone="good">{done}</Notice>}
                  {publishNote && <p className="text-xs text-ch-muted">{publishNote}</p>}
                </div>
              </section>
            </div>
            <Suggestions
              crowd={crowd}
              applied={applied}
              base={prediction}
              predictWith={(s) => predict(applyScoreChange(scores, s.scoreChange), model.state, model.baseline, timing)}
              onApply={apply}
            />
          </div>
        </>
      ) : (
        <section className="rounded-xl border border-dashed border-ch-border p-6 text-center text-ch-muted">
          Run the crowd to see where readers stop, what they&apos;d say, and the reach your own history predicts.
        </section>
      )}
    </div>
  );
}
