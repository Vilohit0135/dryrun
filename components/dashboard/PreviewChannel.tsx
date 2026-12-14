"use client";

import { useState } from "react";
import AccuracyLine from "@/components/charts/AccuracyLine";
import { FacebookPreview, InstagramPreview, VerticalVideoPreview, XPreview, YouTubePreview } from "@/components/channels/Previews";
import { CrowdReaction, ReadThrough } from "@/components/crowd/Crowd";
import { ChannelHeader, SubTabs } from "@/components/dashboard/ChannelHub";
import VideoStudio from "@/components/studio/VideoStudio";
import { Btn, ModelBadge, Notice, Spinner, fmt, postJson } from "@/components/ui";
import type { Channel, ChannelId } from "@/lib/channels";
import { accuracyOf } from "@/lib/model";
import { SAMPLE_PERSON, type ChannelSample } from "@/lib/sample";
import type { CrowdResult } from "@/lib/types";

const DRAFTS: Partial<Record<ChannelId, string>> = {
  instagram:
    "Your resume has 6 seconds. Here's what recruiters see first, and the one line I'd rewrite today.\n\nSave this for your next application. #dataanalyst #resumetips #careerchange",
  tiktok: "This resume got 0 callbacks. One line changed that. #resumetips #dataanalyst #careertok",
  youtube: "Resume teardown in 30 seconds: the one line that got 3 interviews",
  x: "212 applications, 9 interviews, 2 offers.\n\nThe change wasn't the resume template. It was the first line of every cover letter: a number they could check.\n\nWhat's the number you'd lead with?",
  facebook:
    "Free resume review night at the Austin public library, Thursday 6 pm.\n\nBring a printed resume and one job posting you want. We'll rewrite your top third together.\n\nSeats are first come, first served.",
};

type View = "rehearse" | "results" | "studio";

export default function PreviewChannel({
  channel,
  sample,
  view,
  onView,
  audience,
}: {
  channel: Channel;
  sample: ChannelSample;
  view: View;
  onView: (v: View) => void;
  audience?: string;
}) {
  const tabs: { id: View; label: string }[] = [
    { id: "rehearse", label: "Rehearse a post" },
    { id: "results", label: "Results and accuracy" },
    ...(channel.video ? [{ id: "studio" as const, label: "Video studio" }] : []),
  ];
  const current = tabs.some((t) => t.id === view) ? view : "rehearse";
  return (
    <div className="space-y-5">
      <ChannelHeader
        channel={channel}
        title={sample.handle}
        subtitle={
          <>
            {fmt(sample.followers)} followers, +{fmt(sample.followerChange)} this month. Crowd accuracy {sample.accuracyStart}% at the start, {sample.accuracy}% now.
          </>
        }
        right={<span className="rounded-full bg-ch-surface-2 px-3 py-1 text-xs font-semibold text-ch-muted">Preview channel: posting comes after LinkedIn</span>}
      />
      <SubTabs tabs={tabs} value={current} onChange={onView} />
      {current === "rehearse" && <Rehearse channel={channel} sample={sample} defaultAudience={audience ?? channel.defaultAudience} />}
      {current === "results" && <Results channel={channel} sample={sample} />}
      {current === "studio" && <VideoStudio retention={sample.retention ?? []} platform={channel.name} />}
    </div>
  );
}

function Preview({ channel, text, sample }: { channel: Channel; text: string; sample: ChannelSample }) {
  const author = { name: SAMPLE_PERSON.name, handle: sample.handle.startsWith("@") ? sample.handle : `@${sample.handle.replace(/\W+/g, "").toLowerCase()}`, initials: SAMPLE_PERSON.initials };
  switch (channel.id) {
    case "instagram":
      return <InstagramPreview text={text} author={author} />;
    case "tiktok":
      return <VerticalVideoPreview text={text} author={author} platform="TikTok" />;
    case "youtube":
      return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <YouTubePreview text={text} author={{ ...author, name: sample.handle }} />
          <VerticalVideoPreview text={text} author={author} platform="YouTube Shorts" />
        </div>
      );
    case "x":
      return <XPreview text={text} author={author} />;
    default:
      return <FacebookPreview text={text} author={{ ...author, name: sample.handle }} />;
  }
}

function Rehearse({ channel, sample, defaultAudience }: { channel: Channel; sample: ChannelSample; defaultAudience: string }) {
  const [text, setText] = useState(DRAFTS[channel.id] ?? "");
  const [audience, setAudience] = useState(defaultAudience);
  const [crowd, setCrowd] = useState<CrowdResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [postNote, setPostNote] = useState(false);
  const label = channel.id === "youtube" ? "Title" : channel.video ? "Caption" : channel.id === "x" ? "Post" : "Caption";

  async function run() {
    setError(null);
    setNotice(null);
    if (!text.trim()) return setError(`Write a ${label.toLowerCase()} first.`);
    setBusy(true);
    try {
      const res = await postJson<CrowdResult>("/api/crowd", { text, audience, platform: channel.id });
      setCrowd(res);
      if (res.notice) setNotice(res.notice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The crowd couldn't read this. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <h3 className="font-semibold">Draft for {channel.name}</h3>
          <label className="mt-3 block text-sm">
            <span className="text-ch-muted">Who&apos;s watching</span>
            <input value={audience} onChange={(e) => setAudience(e.target.value)} maxLength={200} className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2" />
          </label>
          <label className="mt-3 block text-sm">
            <span className="text-ch-muted">{label}</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2 leading-relaxed" />
          </label>
          {channel.video && (
            <p className="mt-1 text-xs text-ch-muted">
              The crowd reads the {label.toLowerCase()} today. Watching the video itself, second by second, comes with the video studio in phase 2.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn variant="channel" onClick={run} disabled={busy}>
              {busy && <Spinner />}
              {busy ? "The crowd is reading…" : "Run the crowd"}
            </Btn>
            <Btn variant="channelQuiet" onClick={() => setPostNote(true)}>
              Schedule on {channel.name}
            </Btn>
          </div>
          <div className="mt-3 space-y-2">
            {error && <Notice tone="error">{error}</Notice>}
            {notice && <Notice>{notice}</Notice>}
            {postNote && (
              <Notice>
                Posting to {channel.name} isn&apos;t switched on in this proof of concept. LinkedIn is live: try it under Rehearse a post.
              </Notice>
            )}
          </div>
        </section>
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <h3 className="font-semibold">How it will look on {channel.name}</h3>
          <div className="mt-3">
            <Preview channel={channel} text={text} sample={sample} />
          </div>
        </section>
      </div>
      {crowd && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ReadThrough crowd={crowd} />
          <CrowdReaction crowd={crowd} />
        </div>
      )}
    </div>
  );
}

function Results({ channel, sample }: { channel: Channel; sample: ChannelSample }) {
  const max = Math.max(...sample.posts.map((p) => Math.max(p.high, p.actual))) * 1.05;
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Predicted vs actual, recent {channel.unit}s</h3>
          <ModelBadge label="Checked against real results" />
        </div>
        <p className="mt-1 text-sm text-ch-muted">{channel.video ? "Views" : "Impressions"} after 7 days. The band is the predicted range, the tick the prediction, the dot what happened.</p>
        <ul className="mt-4 divide-y divide-ch-border">
          {sample.posts.map((p) => {
            const acc = accuracyOf(p.predicted, p.actual);
            const inRange = p.actual >= p.low && p.actual <= p.high;
            return (
              <li key={p.title} className="py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-medium">{p.title}</p>
                  <p className="shrink-0 text-xs text-ch-muted tabular">
                    {p.kind}, {p.when}
                  </p>
                </div>
                <div className="relative mt-2 h-4" aria-hidden>
                  <div className="absolute inset-x-0 top-1.5 h-1 rounded-full bg-ch-surface-2" />
                  <div className="absolute top-1 h-2 rounded-full bg-ch-accent opacity-30" style={{ left: `${(p.low / max) * 100}%`, width: `${((p.high - p.low) / max) * 100}%` }} />
                  <div className="absolute top-0 h-4 w-0.5 bg-ch-accent" style={{ left: `${(p.predicted / max) * 100}%` }} />
                  <div className={`absolute top-0.5 size-3 -translate-x-1/2 rounded-full ring-2 ring-ch-surface ${inRange ? "bg-good" : "bg-bad"}`} style={{ left: `${(p.actual / max) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-ch-muted tabular">
                  Predicted {fmt(p.predicted)} ({fmt(p.low)} to {fmt(p.high)}), actual {fmt(p.actual)}: {acc}% accurate{inRange ? "" : ", outside the range"}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="space-y-5">
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <h3 className="font-semibold">Crowd accuracy on {channel.name}</h3>
          <dl className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-ch-muted">First posts</dt>
              <dd className="font-display text-3xl font-semibold tabular">{sample.accuracyStart}%</dd>
            </div>
            <div>
              <dt className="text-sm text-ch-muted">Now</dt>
              <dd className="font-display text-3xl font-semibold tabular">{sample.accuracy}%</dd>
            </div>
          </dl>
        </section>
        <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
          <h3 className="font-semibold">Scheduled</h3>
          <ul className="mt-2 divide-y divide-ch-border text-sm">
            {sample.upcoming.map((u) => (
              <li key={u.title} className="flex justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{u.title}</span>
                  <span className="text-ch-muted">{u.when}</span>
                </span>
                <span className="shrink-0 text-ch-muted tabular">~{fmt(u.predicted)}</span>
              </li>
            ))}
          </ul>
        </section>
        {sample.retention && (
          <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
            <h3 className="font-semibold">Retention, last video</h3>
            <AccuracyLine
              data={sample.retention.map((r) => ({ label: `0:${String(r.at).padStart(2, "0")}`, value: r.pct }))}
              unit="%"
              min={0}
              max={100}
              height={140}
              title="Share still watching"
            />
          </section>
        )}
      </div>
    </div>
  );
}

/* ---------- Connect (preview): the steps a real connection takes ---------- */

export function ConnectFlow({ channel, sample, onDone }: { channel: Channel; sample: ChannelSample; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [importing, setImporting] = useState(false);
  const acc = sample.posts.map((p) => accuracyOf(p.predicted, p.actual));
  const steps = [`Sign in with ${channel.name}`, "Choose the account", "Allow access", "Import past posts"];
  return (
    <div className="mx-auto max-w-2xl space-y-5 py-4">
      <ChannelHeader channel={channel} title={`Connect ${channel.name}`} subtitle="Preview of the connection flow. Nothing leaves this page." />
      <ol className="flex flex-wrap gap-2 text-sm">
        {steps.map((s, i) => (
          <li key={s} className={`rounded-full px-3 py-1 ${i === step ? "bg-ch-accent text-ch-accent-ink" : i < step ? "bg-ch-surface-2 text-ch-ink" : "text-ch-muted ring-1 ring-ch-border"}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      <section className="rounded-xl border border-ch-border bg-ch-surface p-5">
        {step === 0 && (
          <>
            <p>You&apos;d be sent to {channel.name}&apos;s own sign-in page. Dry Run never sees your password.</p>
            <Btn variant="channel" className="mt-4" onClick={() => setStep(1)}>
              Continue to {channel.name}
            </Btn>
          </>
        )}
        {step === 1 && (
          <>
            <p className="font-semibold">Which account should Dry Run post for?</p>
            <label className="mt-3 flex items-center gap-3 rounded-lg border border-ch-border p-3">
              <input type="radio" defaultChecked name="acct" />
              <span>
                <span className="block font-medium">{sample.handle}</span>
                <span className="text-sm text-ch-muted">{fmt(sample.followers)} followers</span>
              </span>
            </label>
            <Btn variant="channel" className="mt-4" onClick={() => setStep(2)}>
              Use this account
            </Btn>
          </>
        )}
        {step === 2 && (
          <>
            <p className="font-semibold">Dry Run is asking to:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li>Publish and schedule posts you approve</li>
              <li>Read results for posts on this account: views, reach, reactions, comments</li>
            </ul>
            <p className="mt-3 font-semibold">Never:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ch-muted">
              <li>Read your messages</li>
              <li>Collect your followers&apos; personal data</li>
            </ul>
            <Btn variant="channel" className="mt-4" onClick={() => setStep(3)}>
              Allow
            </Btn>
          </>
        )}
        {step === 3 && (
          <>
            <p>
              So the first prediction isn&apos;t a cold guess, Dry Run imports your recent posts with their results and back-tests the crowd on them.
            </p>
            {importing ? (
              <Notice tone="good">
                Imported {sample.posts.length} posts. Back-tested: the crowd starts at {Math.round(acc.reduce((a, b) => a + b, 0) / acc.length)}% accuracy on this account.
              </Notice>
            ) : null}
            <Btn
              variant="channel"
              className="mt-4"
              onClick={() => {
                if (importing) onDone();
                else setImporting(true);
              }}
            >
              {importing ? `Open ${channel.name}` : "Import last posts"}
            </Btn>
          </>
        )}
      </section>
    </div>
  );
}
