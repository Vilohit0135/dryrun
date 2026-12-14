"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Scoreboard from "@/components/crowd/Scoreboard";
import ChannelHub, { ChannelHeader, SubTabs, type HubCard } from "@/components/dashboard/ChannelHub";
import PreviewChannel, { ConnectFlow } from "@/components/dashboard/PreviewChannel";
import LinkedInWorkspace from "@/components/workspace/LinkedInWorkspace";
import { AiStatus, ModelBadge, fmt } from "@/components/ui";
import { CHANNELS, type ChannelId } from "@/lib/channels";
import { DEFAULT_WEIGHTS } from "@/lib/model";
import { CHANNEL_SAMPLES, SAMPLE_AUDIENCES, SAMPLE_DRAFT, SAMPLE_PERSON, linkedInExample } from "@/lib/sample";
import { SCORE_KEYS, SCORE_LABEL } from "@/lib/types";
import { formatWhen, toLocalInput } from "@/lib/when";

const ex = linkedInExample();
const LINKEDIN_FOLLOWERS = 4870;

type View = "rehearse" | "results" | "studio";

export default function ExampleDashboard() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tabParam = params.get("tab");
  const active = CHANNELS.some((c) => c.id === tabParam) ? (tabParam as ChannelId) : null;
  const view = (params.get("view") as View) ?? "rehearse";
  const [connected, setConnected] = useState<ChannelId[]>(() => ["linkedin", ...CHANNELS.filter((c) => c.connectedByDefault).map((c) => c.id)]);

  function go(tab: ChannelId | null, v?: View) {
    const q = new URLSearchParams();
    if (tab) q.set("tab", tab);
    if (tab && v && v !== "rehearse") q.set("view", v);
    router.replace(q.size ? `${pathname}?${q}` : pathname, { scroll: false });
  }

  const cards: HubCard[] = useMemo(
    () =>
      CHANNELS.map((c) => {
        const isOn = connected.includes(c.id);
        if (c.id === "linkedin")
          return {
            id: c.id,
            subtitle: SAMPLE_PERSON.name,
            connected: true,
            available: true,
            stats: [
              { label: "Followers", value: fmt(LINKEDIN_FOLLOWERS) },
              { label: "Accuracy", value: `${ex.board.accuracy}%` },
              { label: "Was", value: `${ex.board.firstAccuracy}%` },
            ],
            next: `Draft for ${formatWhen(ex.draftWhen)}, not scheduled yet`,
          };
        const s = CHANNEL_SAMPLES[c.id]!;
        return {
          id: c.id,
          subtitle: isOn ? s.handle : "Not connected yet",
          connected: isOn,
          available: true,
          stats: isOn
            ? [
                { label: "Followers", value: fmt(s.followers) },
                { label: "Accuracy", value: `${s.accuracy}%` },
                { label: "Was", value: `${s.accuracyStart}%` },
              ]
            : undefined,
          next: isOn && s.upcoming[0] ? `${s.upcoming[0].title}, ${s.upcoming[0].when}` : undefined,
        };
      }),
    [connected],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 place-items-center rounded-full bg-house font-semibold text-house-ink">{SAMPLE_PERSON.initials}</span>
        <div>
          <h1 className="font-display text-3xl font-semibold">{SAMPLE_PERSON.name}</h1>
          <p className="text-muted">
            {SAMPLE_PERSON.role}, {SAMPLE_PERSON.city}
          </p>
        </div>
        <div className="ml-auto">
          <AiStatus />
        </div>
      </div>

      {!active && (
        <p className="max-w-3xl text-ink-2">
          Every channel {SAMPLE_PERSON.firstName} posts to, on one board. Open one to rehearse a post in that platform&apos;s own look, see predictions
          against real results, and, for video channels, the video studio.
        </p>
      )}

      <ChannelHub
        cards={cards}
        active={active}
        onOpen={(id) => go(id)}
        render={(id) => {
          const channel = CHANNELS.find((c) => c.id === id)!;
          if (id === "linkedin") return <LinkedInExample view={view === "results" ? "results" : "rehearse"} onView={(v) => go(id, v)} />;
          const sample = CHANNEL_SAMPLES[id]!;
          if (!connected.includes(id)) return <ConnectFlow channel={channel} sample={sample} onDone={() => setConnected((c) => [...c, id])} />;
          return <PreviewChannel channel={channel} sample={sample} view={view} onView={(v) => go(id, v)} audience={SAMPLE_AUDIENCES[0]} />;
        }}
      />
    </div>
  );
}

function LinkedInExample({ view, onView }: { view: "rehearse" | "results"; onView: (v: View) => void }) {
  const channel = CHANNELS[0];
  return (
    <div className="space-y-5">
      <ChannelHeader
        channel={channel}
        title={SAMPLE_PERSON.name}
        subtitle={
          <>
            {fmt(LINKEDIN_FOLLOWERS)} followers. Your average post: {fmt(ex.baseline)} impressions. Crowd accuracy {ex.board.firstAccuracy}% at the start, {ex.board.accuracy}% now.
          </>
        }
        right={<span className="rounded-full bg-ch-accent px-3 py-1 text-xs font-semibold text-ch-accent-ink">Live channel</span>}
      />
      <SubTabs
        tabs={[
          { id: "rehearse", label: "Rehearse a post" },
          { id: "results", label: "Results and accuracy" },
        ]}
        value={view}
        onChange={onView}
      />
      {view === "rehearse" ? (
        <LinkedInWorkspace
          author={{ name: SAMPLE_PERSON.name, headline: `${SAMPLE_PERSON.role} | Helped 140+ analysts land roles`, initials: SAMPLE_PERSON.initials }}
          model={{ state: ex.state, baseline: ex.baseline }}
          audiences={SAMPLE_AUDIENCES}
          initialText={SAMPLE_DRAFT}
          initialCrowd={ex.crowd}
          initialWhen={toLocalInput(ex.draftWhen)}
          onPublish={async ({ publishAt, prediction }) =>
            `Example only, so nothing was posted. With a connected account, Dry Run would ${publishAt ? `publish it on ${formatWhen(publishAt)}` : "publish it now"}, then collect results at 24 hours, 72 hours and 7 days and check them against the prediction of ${fmt(prediction.likely)}.`
          }
          publishNote="In the example nothing is posted. Connect your own account under Rehearse a post to publish for real."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Scoreboard board={ex.board} note="Made-up history, real calculation." />
          <Learned />
        </div>
      )}
    </div>
  );
}

/** What calibration changed: how strongly each crowd score moves reach for this audience, now vs at the start. */
function Learned() {
  const max = Math.max(...SCORE_KEYS.map((k) => Math.max(ex.state.weights[k], DEFAULT_WEIGHTS[k])));
  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">What the crowd learned about your audience</h3>
        <ModelBadge />
      </div>
      <p className="mt-1 text-sm text-ch-muted">How much each quality moves reach, after {ex.state.n} results. The light bar is where every new user starts.</p>
      <ul className="mt-4 space-y-3">
        {SCORE_KEYS.map((k) => {
          const now = ex.state.weights[k];
          const start = DEFAULT_WEIGHTS[k];
          const ratio = now / start;
          return (
            <li key={k} className="text-sm">
              <div className="flex justify-between gap-2">
                <span className="font-medium">{SCORE_LABEL[k]}</span>
                <span className="text-ch-muted tabular">{ratio >= 1.15 ? `${ratio.toFixed(1)}× more than assumed` : ratio <= 0.85 ? `${(1 / ratio).toFixed(1)}× less than assumed` : "about as assumed"}</span>
              </div>
              <div className="relative mt-1 h-2.5 rounded-full bg-ch-surface-2" aria-hidden>
                <div className="absolute inset-y-0 left-0 rounded-full bg-ch-accent" style={{ width: `${(now / max) * 100}%` }} />
                <div className="absolute -top-0.5 h-3.5 w-0.5 bg-ch-ink/40" style={{ left: `${(start / max) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-ch-muted">
        For {SAMPLE_PERSON.firstName}&apos;s readers, the opening and specific proof matter much more than a generic model assumes. That&apos;s why her
        crowd now beats guessing her average post.
      </p>
    </section>
  );
}
