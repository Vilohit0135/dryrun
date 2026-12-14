"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Scoreboard from "@/components/crowd/Scoreboard";
import ChannelHub, { ChannelHeader, SubTabs, UnavailableLink, type HubCard } from "@/components/dashboard/ChannelHub";
import LinkedInWorkspace from "@/components/workspace/LinkedInWorkspace";
import PostsPanel from "@/components/rehearse/PostsPanel";
import { AiStatus, Btn, Notice, Spinner, buttonClass, fmt, postJson } from "@/components/ui";
import { CHANNELS, type ChannelId } from "@/lib/channels";
import type { RehearseState } from "@/lib/rehearse";
import { formatWhen } from "@/lib/when";

type View = "rehearse" | "posts" | "accuracy" | "connection";

const ERRORS: Record<string, string> = {
  not_configured: "LinkedIn isn't set up on this server yet. Add LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET (see the setup steps below), or try the demo account.",
  state: "The sign-in couldn't be verified (it may have taken too long). Try connecting again.",
};

export default function RehearseApp() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<RehearseState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ tone: "good" | "error"; text: string } | null>(null);

  const tab = params.get("tab") === "linkedin" ? "linkedin" : null;
  const view = (["rehearse", "posts", "accuracy", "connection"].includes(params.get("view") ?? "") ? params.get("view") : "rehearse") as View;

  const go = useCallback(
    (t: ChannelId | null, v?: View) => {
      const q = new URLSearchParams();
      if (t) q.set("tab", t);
      if (t && v && v !== "rehearse") q.set("view", v);
      router.replace(q.size ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/rehearse", { cache: "no-store" });
      if (!res.ok) throw new Error(`The server answered ${res.status}.`);
      setState((await res.json()) as RehearseState);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Couldn't load your account.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading from the server on mount
    void load();
    const t = setInterval(load, 60_000); // publishes scheduled posts while the tab is open
    return () => clearInterval(t);
  }, [load]);

  // Messages from the LinkedIn redirect: show once, then clean the URL.
  useEffect(() => {
    const err = params.get("error");
    const ok = params.get("connected");
    if (!err && !ok) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time message from the OAuth redirect
    setFlash(ok ? { tone: "good", text: "LinkedIn is connected. Write a draft and run the crowd." } : { tone: "error", text: ERRORS[err!] ?? err! });
    go("linkedin");
  }, [params, go]);

  if (loadError)
    return (
      <Notice tone="error">
        {loadError}{" "}
        <button type="button" className="underline" onClick={load}>
          Try again
        </button>
      </Notice>
    );
  if (!state)
    return (
      <p className="flex items-center justify-center gap-2 py-20 text-muted">
        <Spinner /> Loading your account…
      </p>
    );

  const c = state.connection;
  const cards: HubCard[] = CHANNELS.map((ch) =>
    ch.id === "linkedin"
      ? {
          id: ch.id,
          subtitle: c ? `${c.name}${c.kind === "demo" ? " (nothing is posted)" : ""}` : "Not connected yet",
          connected: Boolean(c),
          available: true,
          stats: c
            ? [
                { label: "Posts", value: String(state.posts.filter((p) => p.status !== "history").length) },
                { label: "Results", value: String(state.board.posts.length) },
                { label: "Accuracy", value: state.board.accuracy !== null ? `${state.board.accuracy}%` : "–" },
              ]
            : undefined,
          next: nextScheduled(state),
        }
      : { id: ch.id, subtitle: "Coming after LinkedIn", connected: false, available: false, unavailableNote: <UnavailableLink /> },
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Rehearse a post</h1>
          <p className="text-muted">The working proof of concept: your own LinkedIn, a real crowd test, and a model that learns from your results.</p>
        </div>
        <div className="ml-auto">
          <AiStatus />
        </div>
      </div>
      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}
      <ChannelHub
        cards={cards}
        active={tab}
        onOpen={(id) => go(id)}
        render={() => (c ? <Connected state={state} setState={setState} view={view} onView={(v) => go("linkedin", v)} reload={load} /> : <Connect state={state} onDemo={load} />)}
      />
    </div>
  );
}

function nextScheduled(s: RehearseState) {
  const next = s.posts.filter((p) => p.status === "scheduled").sort((a, b) => a.publishAt.localeCompare(b.publishAt))[0];
  return next ? `${formatWhen(next.publishAt)}, “${next.text.split("\n")[0].slice(0, 40)}…”` : undefined;
}

/* ---------- Not connected: how the connection works ---------- */

function Connect({ state, onDemo }: { state: RehearseState; onDemo: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const channel = CHANNELS[0];
  const steps = [
    { who: "You", what: "Click Connect LinkedIn. Dry Run sends you to LinkedIn's own sign-in page; it never sees your password." },
    { who: "LinkedIn", what: "Asks you to allow: your name and photo (openid, profile), your email, and posting for you (w_member_social)." },
    { who: "Dry Run server", what: "LinkedIn returns a one-time code. The server swaps it for an access token (valid about 60 days) and keeps it server-side, never in the browser." },
    { who: "Dry Run server", what: "Posts go out through LinkedIn's Posts API as you, now or at the time you schedule." },
    { who: "You", what: "Add each post's results from LinkedIn's analytics at 24 hours, 72 hours and 7 days, until post-analytics API access is approved. Your model recalibrates on each one." },
  ];
  return (
    <div className="space-y-5">
      <ChannelHeader channel={channel} title="Connect LinkedIn" subtitle="Post as yourself, then check every prediction against what really happened." />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-ch-border bg-ch-surface p-5">
          <h3 className="font-semibold">How the connection works</h3>
          <ol className="mt-4 space-y-4">
            {steps.map((s, i) => (
              <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-ch-accent font-semibold text-ch-accent-ink tabular">{i + 1}</span>
                <span>
                  <span className="block text-sm font-semibold">{s.who}</span>
                  <span className="text-sm text-ch-muted">{s.what}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-ch-muted">
            Dry Run never reads your messages, connections or followers&apos; data. Disconnecting deletes the token and this account&apos;s records here.
          </p>
        </section>
        <section className="space-y-4 rounded-xl border border-ch-border bg-ch-surface p-5">
          <div>
            <h3 className="font-semibold">Your LinkedIn</h3>
            {state.config.linkedin ? (
              <a href="/api/auth/linkedin" className={`${buttonClass("channel")} mt-3`}>
                Connect LinkedIn
              </a>
            ) : (
              <>
                <Btn variant="channel" className="mt-3" disabled>
                  Connect LinkedIn
                </Btn>
                <div className="mt-3 rounded-lg bg-ch-surface-2 p-3 text-sm">
                  <p className="font-semibold">LinkedIn isn&apos;t set up on this server yet</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-5 text-ch-muted">
                    <li>Create an app at developer.linkedin.com and add the products “Sign In with LinkedIn using OpenID Connect” and “Share on LinkedIn”.</li>
                    <li>
                      Add the redirect URL <code className="break-all text-ch-ink">{typeof window === "undefined" ? "" : window.location.origin}/api/auth/linkedin/callback</code>.
                    </li>
                    <li>Put LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env.local and restart the server.</li>
                  </ol>
                </div>
              </>
            )}
          </div>
          <div className="border-t border-ch-border pt-4">
            <h3 className="font-semibold">Or try the whole loop with a demo account</h3>
            <p className="mt-1 text-sm text-ch-muted">
              Same crowd, same model, same scheduler. Nothing is sent to LinkedIn, and you can fill in simulated results to watch the model learn.
            </p>
            <Btn
              variant="channelQuiet"
              className="mt-3"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErr(null);
                try {
                  await postJson("/api/auth/demo", {});
                  await onDemo();
                } catch (e) {
                  setErr(e instanceof Error ? e.message : "Couldn't start the demo.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy && <Spinner />}
              Use the demo account
            </Btn>
            {err && (
              <div className="mt-2">
                <Notice tone="error">{err}</Notice>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------- Connected ---------- */

function Connected({
  state,
  setState,
  view,
  onView,
  reload,
}: {
  state: RehearseState;
  setState: (s: RehearseState) => void;
  view: View;
  onView: (v: View) => void;
  reload: () => Promise<void>;
}) {
  const c = state.connection!;
  const channel = CHANNELS[0];
  const initials = c.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const results = state.board.posts.length;
  return (
    <div className="space-y-5">
      <ChannelHeader
        channel={channel}
        title={c.name}
        subtitle={
          c.kind === "demo"
            ? "Demo account: nothing is sent to LinkedIn."
            : `Connected${c.email ? ` as ${c.email}` : ""}. Sign-in valid until ${new Date(c.expiresAt!).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`
        }
        right={
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${c.kind === "demo" ? "bg-ch-surface-2 text-ch-muted" : "bg-ch-accent text-ch-accent-ink"}`}>
            {c.kind === "demo" ? "Demo" : "Live"}
          </span>
        }
      />
      {c.kind === "linkedin" && c.expired && (
        <Notice tone="error">
          Your LinkedIn sign-in has expired, so scheduled posts can&apos;t go out.{" "}
          <a className="underline" href="/api/auth/linkedin">
            Connect again
          </a>
          .
        </Notice>
      )}
      <SubTabs
        tabs={[
          { id: "rehearse", label: "Rehearse a post" },
          { id: "posts", label: `Posts and results (${state.posts.length})` },
          { id: "accuracy", label: "Accuracy" },
          { id: "connection", label: "Connection" },
        ]}
        value={view}
        onChange={onView}
      />
      {view === "rehearse" && (
        <>
          {results < 5 && (
            <Notice>
              Your model has {results} result{results === 1 ? "" : "s"} to learn from, so ranges are wide. Import your recent posts under Posts and results
              to calibrate it before you post.
            </Notice>
          )}
          <LinkedInWorkspace
            author={{ name: c.name, headline: state.headline || "Add your headline under Connection", initials, picture: c.picture }}
            model={state.model}
            audiences={state.audiences}
            onPublish={async ({ text, audience, crowd, scores, prediction, publishAt }) => {
              const res = await postJson<{ state: RehearseState; post: { linkedinUrl?: string } }>("/api/rehearse/posts", {
                text,
                audience,
                scores,
                prediction,
                crowdSource: crowd.source,
                publishAt,
              });
              setState(res.state);
              if (publishAt) return `Scheduled for ${formatWhen(publishAt)}. Predicted ${fmt(prediction.likely)} impressions; add the results under Posts and results once they're in.`;
              return c.kind === "demo"
                ? `Posted to the demo account (nothing went to LinkedIn). Predicted ${fmt(prediction.likely)} impressions.`
                : `Posted to LinkedIn. Predicted ${fmt(prediction.likely)} impressions. Add the results at 24 hours, 72 hours and 7 days under Posts and results.`;
            }}
            publishNote={c.kind === "demo" ? "Demo account: posts are recorded here, not sent to LinkedIn." : "Posts go out on your LinkedIn as public posts."}
          />
        </>
      )}
      {view === "posts" && <PostsPanel state={state} setState={setState} />}
      {view === "accuracy" && <Scoreboard board={state.board} note={c.kind === "demo" ? "Demo results are simulated." : undefined} />}
      {view === "connection" && <ConnectionPanel state={state} setState={setState} reload={reload} />}
    </div>
  );
}

function ConnectionPanel({ state, setState, reload }: { state: RehearseState; setState: (s: RehearseState) => void; reload: () => Promise<void> }) {
  const c = state.connection!;
  const [headline, setHeadline] = useState(state.headline);
  const [audiences, setAudiences] = useState(state.audiences.join("\n"));
  const [msg, setMsg] = useState<{ tone: "good" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setMsg(null);
    try {
      const res = await fetch("/api/rehearse", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headline, audiences: audiences.split("\n").map((a) => a.trim()).filter(Boolean) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState(data as RehearseState);
      setMsg({ tone: "good", text: "Saved." });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "Couldn't save." });
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <section className="rounded-xl border border-ch-border bg-ch-surface p-5">
        <h3 className="font-semibold">Profile and audiences</h3>
        <label className="mt-3 block text-sm">
          <span className="text-ch-muted">Headline, shown in the preview (LinkedIn doesn&apos;t share it with apps)</span>
          <input value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={220} className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2" />
        </label>
        <label className="mt-3 block text-sm">
          <span className="text-ch-muted">Audiences you rehearse for, one per line</span>
          <textarea value={audiences} onChange={(e) => setAudiences(e.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2" />
        </label>
        <Btn variant="channel" className="mt-3" onClick={save}>
          Save
        </Btn>
        {msg && (
          <div className="mt-2">
            <Notice tone={msg.tone}>{msg.text}</Notice>
          </div>
        )}
      </section>
      <section className="rounded-xl border border-ch-border bg-ch-surface p-5 text-sm">
        <h3 className="font-semibold">What Dry Run holds</h3>
        <dl className="mt-3 space-y-2">
          <div className="flex justify-between gap-3">
            <dt className="text-ch-muted">Connection</dt>
            <dd>{c.kind === "demo" ? "Demo account" : "LinkedIn, OpenID Connect"}</dd>
          </div>
          {c.kind === "linkedin" && (
            <>
              <div className="flex justify-between gap-3">
                <dt className="text-ch-muted">Permissions</dt>
                <dd className="text-right">openid, profile, email, w_member_social</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ch-muted">Token expires</dt>
                <dd>{formatWhen(c.expiresAt!)}</dd>
              </div>
            </>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-ch-muted">Stored</dt>
            <dd className="text-right">Your posts, predictions and the results you add</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ch-muted">Results</dt>
            <dd className="text-right">Entered by hand until LinkedIn approves post-analytics access</dd>
          </div>
        </dl>
        <Btn
          variant="channelQuiet"
          className="mt-5"
          disabled={busy}
          onClick={async () => {
            if (!window.confirm("Disconnect and delete this account's posts and results from Dry Run? Posts already on LinkedIn stay there.")) return;
            setBusy(true);
            await postJson("/api/auth/disconnect", {}).catch(() => null);
            await reload();
            setBusy(false);
          }}
        >
          Disconnect and delete
        </Btn>
      </section>
    </div>
  );
}
