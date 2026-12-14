"use client";

import { useState, type FormEvent } from "react";
import { Btn, Notice, Spinner, fmt, postJson } from "@/components/ui";
import { accuracyOf, finalReach } from "@/lib/model";
import type { RehearseState } from "@/lib/rehearse";
import type { PostRecord, ResultCheckpoint } from "@/lib/types";
import { formatWhen } from "@/lib/when";

const STATUS: Record<PostRecord["status"], { label: string; cls: string }> = {
  scheduled: { label: "Scheduled", cls: "bg-ch-surface-2 text-ch-ink" },
  posted: { label: "Posted", cls: "bg-ch-accent text-ch-accent-ink" },
  history: { label: "Imported", cls: "bg-ch-surface-2 text-ch-muted" },
  failed: { label: "Didn't post", cls: "bg-[#fdecef] text-bad" },
};

export default function PostsPanel({ state, setState }: { state: RehearseState; setState: (s: RehearseState) => void }) {
  const live = state.posts.filter((p) => p.status !== "history");
  const history = state.posts.filter((p) => p.status === "history");
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className="space-y-3">
        <h3 className="font-semibold">Posts through Dry Run</h3>
        {live.length === 0 && (
          <p className="rounded-xl border border-dashed border-ch-border p-6 text-center text-sm text-ch-muted">
            Nothing posted yet. Rehearse a post, then post or schedule it: it shows up here with its prediction.
          </p>
        )}
        {live.map((p) => (
          <PostCard key={p.id} post={p} demo={state.connection?.kind === "demo"} setState={setState} />
        ))}
      </section>
      <div className="space-y-5">
        <ImportPanel state={state} setState={setState} />
        {history.length > 0 && (
          <section className="rounded-xl border border-ch-border bg-ch-surface p-4 text-sm">
            <h3 className="font-semibold">Imported history ({history.length})</h3>
            <p className="mt-1 text-ch-muted">Back-tested: each was predicted from only the posts before it.</p>
            <ul className="mt-2 max-h-72 divide-y divide-ch-border overflow-y-auto">
              {history.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-1.5">
                  <span className="min-w-0 truncate">{p.text.split("\n")[0]}</span>
                  <span className="shrink-0 text-ch-muted tabular">{fmt(finalReach(p) ?? 0)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, demo, setState }: { post: PostRecord; demo: boolean; setState: (s: RehearseState) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const actual = finalReach(post);
  const pred = post.prediction;

  async function act(kind: "simulate" | "retry" | "delete") {
    setBusy(kind);
    setError(null);
    try {
      if (kind === "delete") {
        const res = await fetch(`/api/rehearse/posts/${post.id}`, { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setState(data);
      } else {
        const data = await postJson<RehearseState | { state: RehearseState }>(`/api/rehearse/posts/${post.id}/${kind}`, {});
        setState("state" in data ? data.state : data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't work.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <article className="rounded-xl border border-ch-border bg-ch-surface p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[post.status].cls}`}>{STATUS[post.status].label}</span>
        <span className="text-ch-muted">{formatWhen(post.publishAt)}</span>
        {post.linkedinUrl && (
          <a href={post.linkedinUrl} target="_blank" rel="noreferrer" className="ml-auto font-medium text-ch-accent underline underline-offset-2">
            View on LinkedIn
          </a>
        )}
      </div>
      <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm">{post.text}</p>
      {post.error && (
        <div className="mt-2">
          <Notice tone="error">{post.error}</Notice>
        </div>
      )}
      {pred && (
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-ch-surface-2 p-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-ch-muted">Predicted</p>
            <p className="font-semibold tabular">{fmt(pred.likely)}</p>
          </div>
          <div>
            <p className="text-xs text-ch-muted">Range</p>
            <p className="tabular">
              {fmt(pred.low)} to {fmt(pred.high)}
            </p>
          </div>
          <div>
            <p className="text-xs text-ch-muted">Actual (latest)</p>
            <p className="font-semibold tabular">{actual !== undefined ? fmt(actual) : "–"}</p>
          </div>
          <div>
            <p className="text-xs text-ch-muted">Accuracy</p>
            <p className={`font-semibold tabular ${actual !== undefined ? (actual >= pred.low && actual <= pred.high ? "text-good" : "text-bad") : ""}`}>
              {actual !== undefined ? `${accuracyOf(pred.likely, actual)}%` : "–"}
            </p>
          </div>
        </div>
      )}
      {post.results.length > 0 && (
        <p className="mt-2 text-xs text-ch-muted tabular">
          {post.results
            .map((r) => `${r.checkpoint}: ${fmt(r.impressions)} impressions, ${r.reactions} reactions, ${r.comments} comments${r.simulated ? " (simulated)" : ""}`)
            .join("; ")}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {post.status === "posted" && (
          <Btn size="sm" variant="channel" onClick={() => setOpen((o) => !o)}>
            {open ? "Close" : "Add results"}
          </Btn>
        )}
        {post.status === "posted" && demo && (
          <Btn size="sm" variant="channelQuiet" disabled={busy !== null} onClick={() => act("simulate")}>
            {busy === "simulate" && <Spinner />}
            Simulate results
          </Btn>
        )}
        {post.status === "failed" && (
          <Btn size="sm" variant="channel" disabled={busy !== null} onClick={() => act("retry")}>
            {busy === "retry" && <Spinner />}
            Try again now
          </Btn>
        )}
        {(post.status === "scheduled" || post.status === "failed") && (
          <Btn size="sm" variant="channelQuiet" disabled={busy !== null} onClick={() => act("delete")}>
            {post.status === "scheduled" ? "Cancel" : "Remove"}
          </Btn>
        )}
      </div>
      {error && (
        <div className="mt-2">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {open && <ResultForm post={post} setState={setState} onDone={() => setOpen(false)} />}
    </article>
  );
}

function ResultForm({ post, setState, onDone }: { post: PostRecord; setState: (s: RehearseState) => void; onDone: () => void }) {
  const have = new Set(post.results.map((r) => r.checkpoint));
  const [checkpoint, setCheckpoint] = useState<ResultCheckpoint>(have.has("24h") ? (have.has("72h") ? "7d" : "72h") : "24h");
  const [v, setV] = useState({ impressions: "", reactions: "", comments: "", reposts: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const num = (s: string) => (s.trim() === "" ? 0 : Number(s.replace(/,/g, "")));
      const data = await postJson<RehearseState>(`/api/rehearse/posts/${post.id}/results`, {
        checkpoint,
        impressions: num(v.impressions),
        reactions: num(v.reactions),
        comments: num(v.comments),
        reposts: num(v.reposts),
      });
      setState(data);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the results.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-3 rounded-lg border border-ch-border p-3 text-sm">
      <p className="text-ch-muted">From the post&apos;s analytics on LinkedIn (“View analytics” under the post).</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <label className="block">
          <span className="text-xs text-ch-muted">After</span>
          <select value={checkpoint} onChange={(e) => setCheckpoint(e.target.value as ResultCheckpoint)} className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-2 py-1.5">
            <option value="24h">24 hours</option>
            <option value="72h">72 hours</option>
            <option value="7d">7 days</option>
          </select>
        </label>
        {(["impressions", "reactions", "comments", "reposts"] as const).map((k) => (
          <label key={k} className="block">
            <span className="text-xs capitalize text-ch-muted">{k}</span>
            <input
              inputMode="numeric"
              value={v[k]}
              onChange={(e) => setV((p) => ({ ...p, [k]: e.target.value }))}
              required={k === "impressions"}
              className="mt-1 w-full rounded-lg border border-ch-border bg-ch-surface px-2 py-1.5 tabular"
            />
          </label>
        ))}
      </div>
      <Btn type="submit" size="sm" variant="channel" disabled={busy}>
        {busy && <Spinner />}
        Save results
      </Btn>
      {error && <Notice tone="error">{error}</Notice>}
    </form>
  );
}

function ImportPanel({ state, setState }: { state: RehearseState; setState: (s: RehearseState) => void }) {
  const [csv, setCsv] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "good" | "error"; text: string } | null>(null);
  const demo = state.connection?.kind === "demo";

  async function run(body: object) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await postJson<{ state: RehearseState; imported: number; skipped: number }>("/api/rehearse/import", body);
      setState(res.state);
      setCsv("");
      setMsg({
        tone: "good",
        text: `Imported ${res.imported} post${res.imported === 1 ? "" : "s"}${res.skipped ? `, skipped ${res.skipped} line${res.skipped === 1 ? "" : "s"} that couldn't be read` : ""}. Your model is calibrated on them.`,
      });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "Import failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-ch-border bg-ch-surface p-4 text-sm">
      <h3 className="font-semibold">Import past posts</h3>
      <p className="mt-1 text-ch-muted">
        So the first prediction isn&apos;t a cold guess. One post per line: date, impressions, first line of the post. Copy them from your LinkedIn
        analytics export.
      </p>
      <textarea
        value={csv}
        onChange={(e) => setCsv(e.target.value)}
        rows={5}
        placeholder={"2026-11-03, 1840, What I learned from 212 applications\n2026-11-10, 960, Some personal news"}
        aria-label="Past posts, one per line"
        className="mt-2 w-full rounded-lg border border-ch-border bg-ch-surface px-3 py-2 font-mono text-xs"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        <Btn size="sm" variant="channel" disabled={busy || !csv.trim()} onClick={() => run({ csv })}>
          {busy && <Spinner />}
          Import
        </Btn>
        {demo && (
          <Btn size="sm" variant="channelQuiet" disabled={busy} onClick={() => run({ demo: true })}>
            Load 12 weeks of sample history
          </Btn>
        )}
      </div>
      {msg && (
        <div className="mt-2">
          <Notice tone={msg.tone}>{msg.text}</Notice>
        </div>
      )}
    </section>
  );
}
