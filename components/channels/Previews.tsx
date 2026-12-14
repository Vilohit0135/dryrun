"use client";

import { useState } from "react";

/*
  How a post appears on each platform. Shapes, cut-offs and limits follow each
  platform's feed; colors come from the channel theme. Platform logos are not
  reproduced: names and layouts are enough to judge the post.
*/

type Author = { name: string; handle: string; initials: string };

function Avatar({ initials, ring, size = "size-9" }: { initials: string; ring?: string; size?: string }) {
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full p-[2px]`} style={{ background: ring ?? "transparent" }}>
      <span className="grid size-full place-items-center rounded-full bg-ch-surface-2 text-xs font-semibold text-ch-ink ring-2 ring-ch-surface">
        {initials}
      </span>
    </span>
  );
}

function clip(text: string, n: number) {
  return text.length > n ? { shown: text.slice(0, n).replace(/\s+\S*$/, ""), cut: true } : { shown: text, cut: false };
}

/* ---------- Instagram: square media, caption cut at ~125 characters ---------- */

export function InstagramPreview({ text, author, media = "Reel" }: { text: string; author: Author; media?: string }) {
  const [open, setOpen] = useState(false);
  const c = clip(text.replace(/\n+/g, " "), 125);
  return (
    <article className="mx-auto w-full max-w-[380px] overflow-hidden rounded-lg border border-ch-border bg-ch-surface text-[0.9rem]">
      <header className="flex items-center gap-2.5 p-3">
        <Avatar initials={author.initials} ring="var(--ch-gradient)" />
        <span className="font-semibold">{author.handle.replace(/^@/, "")}</span>
      </header>
      <div className="relative grid aspect-[4/5] place-items-center bg-ch-surface-2 text-ch-muted">
        <span className="text-sm">{media} cover</span>
        <svg aria-hidden viewBox="0 0 24 24" className="absolute right-3 top-3 size-5 text-ch-ink/60" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
      <div className="flex gap-4 px-3 pt-3 text-ch-ink" aria-hidden>
        {["M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z", "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z", "M22 3 11 14M22 3l-7 19-4-8-8-4z"].map((d) => (
          <svg key={d} viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d={d} />
          </svg>
        ))}
      </div>
      <p className="px-3 pt-2 pb-3 leading-snug">
        <span className="font-semibold">{author.handle.replace(/^@/, "")}</span>{" "}
        {open || !c.cut ? text : c.shown}
        {c.cut && !open && (
          <button type="button" onClick={() => setOpen(true)} className="text-ch-muted">
            … more
          </button>
        )}
      </p>
      <p className="border-t border-ch-border px-3 py-2 text-xs text-ch-muted">Instagram shows about 125 characters of a caption before “more”.</p>
    </article>
  );
}

/* ---------- X: 280 characters, the overflow highlighted ---------- */

export function XPreview({ text, author }: { text: string; author: Author }) {
  const over = text.length - 280;
  return (
    <article className="mx-auto w-full max-w-[560px] rounded-xl border border-ch-border bg-ch-surface p-4 text-[0.95rem]">
      <div className="flex gap-3">
        <Avatar initials={author.initials} size="size-10" />
        <div className="min-w-0 flex-1">
          <p className="truncate">
            <span className="font-bold">{author.name}</span> <span className="text-ch-muted">{author.handle}</span>
          </p>
          <p className="mt-0.5 whitespace-pre-wrap break-words leading-snug">
            {over > 0 ? (
              <>
                {text.slice(0, 280)}
                <mark className="rounded bg-[#f4212e]/25 text-inherit">{text.slice(280)}</mark>
              </>
            ) : (
              text
            )}
          </p>
          <div className="mt-3 flex justify-between text-ch-muted" aria-hidden>
            {["Reply", "Repost", "Like", "Views"].map((l) => (
              <span key={l} className="text-xs">
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className={`mt-3 border-t border-ch-border pt-2 text-xs tabular ${over > 0 ? "text-[#f4212e]" : "text-ch-muted"}`}>
        {over > 0 ? `${over} characters over X's 280 limit. Trim it or turn it into a thread.` : `${280 - text.length} of 280 characters left.`}
      </p>
    </article>
  );
}

/* ---------- Vertical video: TikTok, Reels, Shorts, with the safe zone ---------- */

export function VerticalVideoPreview({ text, author, platform }: { text: string; author: Author; platform: "TikTok" | "YouTube Shorts" | "Instagram Reels" }) {
  const [safe, setSafe] = useState(true);
  const c = clip(text.replace(/\n+/g, " "), platform === "TikTok" ? 100 : 80);
  return (
    <div className="mx-auto w-full max-w-[300px]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[1.6rem] border-4 border-black bg-gradient-to-b from-[#2a2a2a] to-[#0d0d0d] text-white">
        <div className="absolute inset-0 grid place-items-center text-sm text-white/50">Video</div>
        {safe && (
          <>
            <div className="absolute inset-x-0 top-0 h-[11%] bg-[repeating-linear-gradient(45deg,rgba(254,44,85,.35)_0_6px,transparent_6px_12px)]" />
            <div className="absolute right-0 bottom-[20%] h-[42%] w-[17%] bg-[repeating-linear-gradient(45deg,rgba(254,44,85,.35)_0_6px,transparent_6px_12px)]" />
            <div className="absolute inset-x-0 bottom-0 h-[20%] bg-[repeating-linear-gradient(45deg,rgba(254,44,85,.35)_0_6px,transparent_6px_12px)]" />
          </>
        )}
        <div className="absolute right-2 bottom-[24%] flex flex-col items-center gap-4" aria-hidden>
          <span className="grid size-9 place-items-center rounded-full bg-white/20 text-[10px] font-semibold">{author.initials}</span>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-7 rounded-full bg-white/25" />
          ))}
        </div>
        <div className="absolute bottom-[6%] left-3 right-[20%] text-[0.8rem] leading-snug drop-shadow">
          <p className="font-semibold">{author.handle}</p>
          <p className="mt-1">
            {c.shown}
            {c.cut && <span className="text-white/70"> … more</span>}
          </p>
        </div>
      </div>
      <label className="mt-2 flex items-center gap-2 text-xs text-ch-muted">
        <input type="checkbox" checked={safe} onChange={(e) => setSafe(e.target.checked)} />
        Show where {platform}&apos;s buttons and caption cover the video
      </label>
    </div>
  );
}

/* ---------- YouTube long-form: 16:9 thumbnail, title cut at ~70 characters ---------- */

export function YouTubePreview({ text, author }: { text: string; author: Author }) {
  const title = text.split("\n")[0] ?? "";
  const c = clip(title, 70);
  return (
    <article className="mx-auto w-full max-w-[400px]">
      <div className="grid aspect-video place-items-center rounded-xl bg-ch-surface-2 text-sm text-ch-muted">Thumbnail</div>
      <div className="mt-3 flex gap-3">
        <Avatar initials={author.initials} />
        <div className="min-w-0">
          <p className="font-semibold leading-snug">
            {c.shown}
            {c.cut && "…"}
          </p>
          <p className="mt-0.5 text-sm text-ch-muted">{author.name}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-ch-muted">Titles over about 70 characters are cut in search and on the home page.</p>
    </article>
  );
}

/* ---------- Facebook: text post, "See more" after about 5 lines ---------- */

export function FacebookPreview({ text, author }: { text: string; author: Author }) {
  const [open, setOpen] = useState(false);
  const lines = text.split("\n");
  const cut = !open && (lines.length > 5 || text.length > 480);
  const shown = cut ? clip(lines.slice(0, 5).join("\n"), 480).shown : text;
  return (
    <article className="mx-auto w-full max-w-[500px] rounded-lg bg-ch-surface p-4 text-[0.95rem] shadow-sm ring-1 ring-ch-border">
      <header className="flex items-center gap-2.5">
        <Avatar initials={author.initials} size="size-10" />
        <div>
          <p className="font-semibold">{author.name}</p>
          <p className="text-xs text-ch-muted">Scheduled</p>
        </div>
      </header>
      <p className="mt-3 whitespace-pre-wrap leading-snug">
        {shown}
        {cut && (
          <button type="button" onClick={() => setOpen(true)} className="font-semibold">
            … See more
          </button>
        )}
      </p>
      <div className="mt-3 flex justify-around border-t border-ch-border pt-2 text-sm font-semibold text-ch-muted" aria-hidden>
        <span>Like</span>
        <span>Comment</span>
        <span>Share</span>
      </div>
    </article>
  );
}
