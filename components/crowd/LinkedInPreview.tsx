"use client";

import { useLayoutEffect, useRef, useState } from "react";

/*
  A LinkedIn feed card at the real feed widths. LinkedIn collapses a post to
  about three lines and adds "…more", so the clamp here is by rendered lines at
  the chosen width, not by character count.
*/

const WIDTHS = { desktop: 552, mobile: 360 } as const;

function renderText(text: string) {
  return text.split(/(\s#[\p{L}\p{N}_]+|^#[\p{L}\p{N}_]+|https?:\/\/\S+)/gu).map((part, i) =>
    /^\s?#/.test(part) || /^https?:/.test(part) ? (
      <span key={i} className="font-semibold text-[#0a66c2]">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export default function LinkedInPreview({
  text,
  name,
  headline,
  initials,
  picture,
}: {
  text: string;
  name: string;
  headline: string;
  initials: string;
  picture?: string;
}) {
  const [device, setDevice] = useState<keyof typeof WIDTHS>("desktop");
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const body = useRef<HTMLParagraphElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  // Start at the phone width when the desktop card wouldn't fit.
  useLayoutEffect(() => {
    if (frame.current && frame.current.clientWidth < WIDTHS.desktop) setDevice("mobile");
  }, []);

  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    setOverflows(el.scrollHeight > el.clientHeight + 1);
  }, [text, device, expanded]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="text-ch-muted">How it looks in the feed</span>
        <div role="group" aria-label="Preview width" className="inline-flex rounded-full border border-ch-border p-0.5">
          {(Object.keys(WIDTHS) as (keyof typeof WIDTHS)[]).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => {
                setDevice(d);
                setExpanded(false);
              }}
              className={`rounded-full px-3 py-0.5 capitalize ${device === d ? "bg-ch-ink text-ch-surface" : "text-ch-muted"}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <div ref={frame} className="overflow-x-auto">
        <article
          className="mx-auto rounded-lg border border-[#e0dfdc] bg-white text-[#191919] shadow-[0_0_0_1px_rgba(0,0,0,0.02)]"
          style={{ width: WIDTHS[device], fontFamily: "-apple-system, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif" }}
        >
          <header className="flex gap-2 px-4 pt-3">
            {picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={picture} alt="" className="size-12 rounded-full object-cover" />
            ) : (
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#dce6f1] text-[15px] font-semibold text-[#0a66c2]">
                {initials}
              </span>
            )}
            <div className="min-w-0 leading-tight">
              <p className="text-[14px] font-semibold">{name}</p>
              <p className="truncate text-[12px] text-[#666]">{headline}</p>
              <p className="flex items-center gap-1 text-[12px] text-[#666]">
                Now ·
                <svg aria-label="Visible to anyone" viewBox="0 0 16 16" className="size-3" fill="currentColor">
                  <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm4.9 6h-2a11 11 0 00-.9-3.9A5 5 0 0112.9 7zM8 3c.5.6 1.3 2 1.5 4h-3C6.7 5 7.5 3.6 8 3zM3.1 9h2a11 11 0 00.9 3.9A5 5 0 013.1 9zm2-2h-2A5 5 0 016 3.1 11 11 0 005.1 7zM8 13c-.5-.6-1.3-2-1.5-4h3c-.2 2-1 3.4-1.5 4zm2-.1a11 11 0 00.9-3.9h2a5 5 0 01-2.9 3.9z" />
                </svg>
              </p>
            </div>
          </header>
          <div className="px-4 pt-2 pb-2 text-[14px] leading-[20px]">
            <p ref={body} className={`whitespace-pre-wrap break-words ${expanded ? "" : "line-clamp-3"}`}>
              {text ? renderText(text) : <span className="text-[#666]">Your post will appear here.</span>}
            </p>
            {overflows && !expanded && (
              <button type="button" onClick={() => setExpanded(true)} className="text-[14px] text-[#666] hover:text-[#0a66c2] hover:underline">
                …more
              </button>
            )}
          </div>
          <footer className="mx-4 flex justify-between border-t border-[#e8e8e8] py-1 text-[13px] font-semibold text-[#666]">
            {["Like", "Comment", "Repost", "Send"].map((a) => (
              <span key={a} className="rounded px-2 py-2">
                {a}
              </span>
            ))}
          </footer>
        </article>
      </div>
      <p className="mt-2 text-xs text-ch-muted">
        LinkedIn shows about three lines before “…more”. Everything below that is read only by people who tap.
      </p>
    </div>
  );
}
