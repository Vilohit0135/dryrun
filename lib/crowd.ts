// The offline crowd: a deterministic reader used in demo mode (no Claude key),
// as the fallback when Claude is unavailable, and to score imported history
// for back-testing (free and fast, so every past post can be scored).
// It reads the same signals the Claude crowd is asked about, so both feed
// the same per-user model in lib/model.ts.

import type { BestTime, CrowdComment, CrowdResult, Scores, Segment, Suggestion, TagVerdict } from "./types";

const GENERIC_OPENERS = [
  /^some (personal )?news/i,
  /^(i'?m|i am) (so )?(excited|thrilled|happy|humbled|proud) to/i,
  /^(excited|thrilled|happy|humbled|proud) to (share|announce)/i,
  /^after (\d+ )?(months|years|weeks) of/i,
  /^i want(ed)? to share/i,
  /^it'?s been a while/i,
  /^a (quick )?(thought|reflection)/i,
];

const GENERIC_TAGS = new Set(["motivation", "success", "inspiration", "linkedin", "business", "career", "growth", "mindset", "leadership", "work"]);

const STOP = new Set(
  "the a an and or of in on for to with at by from is are was were be been i you we they my our your it this that as into about".split(" "),
);

const clamp = (v: number, lo = 0, hi = 10) => Math.max(lo, Math.min(hi, v));
const round1 = (v: number) => Math.round(v * 10) / 10;
const hasNumber = (s: string) => /\d/.test(s);
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
const stem = (w: string) => w.replace(/(ing|ers|er|es|s)$/, "");

/** Posts are read line by line. One long paragraph is split into sentences. */
export function splitLines(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 1 && lines[0].length > 200) {
    return lines[0].match(/[^.!?]+[.!?]+["”]?|\S[^.!?]*$/g)?.map((s) => s.trim()) ?? lines;
  }
  return lines;
}

export function hashtags(text: string): string[] {
  return Array.from(text.matchAll(/(^|\s)#([\p{L}\p{N}_]+)/gu)).map((m) => m[2]);
}

function isGenericOpener(line: string) {
  return GENERIC_OPENERS.some((re) => re.test(line.trim()));
}

function audienceOverlap(text: string, audience: string) {
  const a = new Set(words(audience).map(stem));
  const t = new Set(words(text).map(stem));
  let n = 0;
  for (const w of a) if (t.has(w)) n++;
  return n;
}

/** Scores 0–10 for each signal the model uses. */
export function scorePost(text: string, audience: string): Scores {
  const lines = splitLines(text);
  const first = lines[0] ?? "";
  const last = lines[lines.length - 1] ?? "";
  const body = lines.join(" ");
  const numbers = (body.match(/\d[\d,.%$kKmM]*/g) ?? []).length;
  const tags = hashtags(text);

  let hook = 4.5;
  if (hasNumber(first)) hook += 2.2;
  if (first.length <= 90) hook += 1.2;
  if (first.length > 160) hook -= 1.5;
  if (isGenericOpener(first)) hook -= 2.8;
  if (/\?$/.test(first)) hook += 0.6;
  if (/\byou\b/i.test(first)) hook += 0.4;

  const avgLen = body.length / Math.max(lines.length, 1);
  let clarity = 6.5;
  if (avgLen > 140) clarity -= 1.5;
  if (avgLen < 90) clarity += 0.8;
  if (body.length > 1600) clarity -= 1.5;
  if (body.length < 120) clarity -= 1;
  clarity -= lines.filter((l) => l.length > 240).length * 1.2;

  const overlap = audienceOverlap(text, audience);
  let fit = 4.8 + Math.min(overlap, 3) * 0.9;
  if (/\b(hiring|interview|offer|role|job|resume|recruit|career|client|customer|founder|launch)\w*/i.test(body)) fit += 0.8;

  let credibility = 4 + Math.min(numbers, 4) * 0.9;
  if (/\b(i|we) (built|cut|grew|reduced|increased|shipped|launched|saved|doubled)\b/i.test(body)) credibility += 1;

  let cta = 3;
  if (/\?\s*$/.test(last)) cta += 3.2;
  if (/\b(comment|tell me|what's|what is|share yours|dm me|reply|would you)\b/i.test(last)) cta += 1.5;

  // Too many tags reads as spam to most audiences
  if (tags.length > 4) {
    clarity -= 0.8;
    credibility -= 0.6;
  }

  return {
    hook: round1(clamp(hook)),
    clarity: round1(clamp(clarity)),
    fit: round1(clamp(fit)),
    credibility: round1(clamp(credibility)),
    cta: round1(clamp(cta)),
  };
}

/** Share of the crowd still reading at each line. */
function readThroughFor(lines: string[], s: Scores): number[] {
  const out: number[] = [];
  let r = 100;
  lines.forEach((line, i) => {
    if (i === 1) r *= 0.42 + 0.052 * s.hook;
    else if (i > 1) {
      let keep = 0.8 + 0.011 * s.clarity + 0.006 * s.fit;
      if (hasNumber(line)) keep += 0.06;
      if (line.length > 170) keep -= 0.06;
      if (isGenericOpener(line)) keep -= 0.05;
      r *= Math.max(0.62, Math.min(0.98, keep));
    }
    out.push(Math.round(r));
  });
  return out;
}

function biggestDrop(rt: number[]): number {
  let at = 1;
  let worst = -1;
  for (let i = 1; i < rt.length; i++) {
    const d = rt[i - 1] - rt[i];
    if (d > worst) {
      worst = d;
      at = i + 1;
    }
  }
  return at;
}

/** A short name for the audience, for sentences like "Recruiters stop reading…" */
export function audienceShort(audience: string) {
  const first = audience.split(/\s+(?:in|at|from|who|near|within|,)\s+|,/i)[0].trim();
  const head = first.split(/\s+and\s+/i)[0];
  return head.charAt(0).toUpperCase() + head.slice(1);
}

function segmentsFor(audience: string): Segment[] {
  const core = audienceShort(audience);
  return [
    { name: core, share: 0.55, note: "The people you picked. Their reactions carry most of the prediction." },
    { name: "Peers in the same field", share: 0.3, note: "Likely to react if the post teaches them something." },
    { name: "Your wider network", share: 0.15, note: "Friends, former colleagues: supportive, but light readers." },
  ];
}

function bestTimeFor(audience: string): BestTime {
  const a = audience.toLowerCase();
  const tz = /austin|texas|chicago|dallas|houston/.test(a)
    ? "Central time"
    : /new york|nyc|boston|atlanta|miami|toronto/.test(a)
      ? "Eastern time"
      : /san francisco|bay area|seattle|los angeles|la\b|portland/.test(a)
        ? "Pacific time"
        : /london|uk\b/.test(a)
          ? "UK time"
          : "your audience's local time";
  if (/parent|neighbo|local|shop|customers near/.test(a))
    return { day: "Saturday", time: "9:00 am", timezone: tz, reason: "Local and family audiences browse on weekend mornings." };
  if (/student|graduate|early-career|20–28|gen z/.test(a))
    return { day: "Wednesday", time: "7:30 pm", timezone: tz, reason: "Early-career readers scroll after work or class." };
  if (/founder|investor|vc\b|startup/.test(a))
    return { day: "Tuesday", time: "7:45 am", timezone: tz, reason: "Founders and investors read before the first meeting." };
  return { day: "Tuesday", time: "8:10 am", timezone: tz, reason: "Professionals check LinkedIn on the commute and with first coffee, Tuesday to Thursday." };
}

function tagVerdicts(text: string): TagVerdict[] {
  const tags = hashtags(text);
  return tags.map((t, i) => {
    const lower = t.toLowerCase();
    if (i >= 4) return { tag: t, verdict: "hurts", reason: "Past three or four tags, readers start to see the post as promotional." };
    if (GENERIC_TAGS.has(lower)) return { tag: t, verdict: "no effect", reason: "Too broad: your audience doesn't follow it." };
    return { tag: t, verdict: "helps", reason: "Specific enough that people in this field follow it." };
  });
}

function stripTags(text: string) {
  return text.replace(/(^|\s)#[\p{L}\p{N}_]+/gu, "").replace(/[ \t]+\n/g, "\n").trim();
}

function suggestionsFor(lines: string[], s: Scores, text: string): Suggestion[] {
  const out: Suggestion[] = [];
  const first = lines[0] ?? "";
  const resultIdx = lines.findIndex((l, i) => i > 0 && hasNumber(l) && l.length < 180);

  if (s.hook < 7 && resultIdx > 0) {
    const rest = lines.filter((_, i) => i !== resultIdx && !(i === 0 && isGenericOpener(first)));
    const rewrite = [lines[resultIdx], ...rest].join("\n");
    out.push({
      id: "opening",
      kind: "opening",
      title: "Move the result to the first line",
      detail: `“${lines[resultIdx]}” is the reason to keep reading, and it's on line ${resultIdx + 1}. Most readers decide by line 2.`,
      rewrite,
      scoreChange: { hook: Math.min(10, s.hook + 3) - s.hook, credibility: 0.4 },
    });
  } else if (s.hook < 6 && isGenericOpener(first) && lines.length > 1) {
    out.push({
      id: "opening",
      kind: "opening",
      title: "Cut the warm-up line",
      detail: `“${first}” could open any post. Start with the second line instead.`,
      rewrite: lines.slice(1).join("\n"),
      scoreChange: { hook: 2 },
    });
  }

  const longIdx = lines.findIndex((l) => l.length > 220);
  if (longIdx >= 0) {
    const parts = lines[longIdx].match(/[^.!?]+[.!?]+["”]?|\S[^.!?]*$/g)?.map((p) => p.trim()) ?? [lines[longIdx]];
    if (parts.length > 1) {
      const next = [...lines.slice(0, longIdx), ...parts, ...lines.slice(longIdx + 1)];
      out.push({
        id: "format",
        kind: "format",
        title: `Break up line ${longIdx + 1}`,
        detail: "On a phone that line fills the screen. One sentence per line keeps people moving.",
        rewrite: next.join("\n"),
        scoreChange: { clarity: 1.5 },
      });
    }
  }

  if (lines.length > 9) {
    const weakest = lines
      .map((l, i) => ({ l, i }))
      .filter(({ l, i }) => i > 0 && i < lines.length - 1 && !hasNumber(l))
      .sort((a, b) => b.l.length - a.l.length)[0];
    if (weakest) {
      out.push({
        id: "cut",
        kind: "cut",
        title: `Cut line ${weakest.i + 1}`,
        detail: `“${weakest.l.slice(0, 90)}${weakest.l.length > 90 ? "…" : ""}” repeats what the lines around it say.`,
        rewrite: lines.filter((_, i) => i !== weakest.i).join("\n"),
        scoreChange: { clarity: 1 },
      });
    }
  }

  if (s.cta < 5) {
    const ask = /offer|hired|job|interview|role/i.test(text)
      ? "What's the one number you'd lead with?"
      : /client|customer|consult/i.test(text)
        ? "What would you have done differently?"
        : "What's worked for you?";
    out.push({
      id: "cta",
      kind: "cta",
      title: "End with a question",
      detail: `Posts that ask something specific get more comments, and comments carry the post further. Try: “${ask}”`,
      rewrite: `${text.trim()}\n\n${ask}`,
      scoreChange: { cta: 3.5 },
    });
  }

  const tags = hashtags(text);
  if (tags.length > 3) {
    const keep = tags.filter((t) => !GENERIC_TAGS.has(t.toLowerCase())).slice(0, 3);
    out.push({
      id: "tags",
      kind: "tags",
      title: `Keep ${keep.length || 2} tags, drop ${tags.length - (keep.length || 2)}`,
      detail: "Broad tags reach nobody in particular, and a wall of them makes the post look like an ad.",
      rewrite: `${stripTags(text)}${keep.length ? `\n\n${keep.map((t) => `#${t}`).join(" ")}` : ""}`,
      scoreChange: { clarity: 0.6, credibility: 0.5 },
    });
  }

  return out;
}

function commentsFor(lines: string[], s: Scores, audience: string, drop: number): CrowdComment[] {
  const who = audienceShort(audience).replace(/s$/, "");
  const out: CrowdComment[] = [];
  const numberLine = lines.findIndex((l) => hasNumber(l));
  if (numberLine >= 0) {
    out.push({
      persona: `${who}, 8 years in the field`,
      text: `“${lines[numberLine].slice(0, 70)}${lines[numberLine].length > 70 ? "…" : ""}”: that's the part I'd share.`,
      tone: "positive",
      line: numberLine + 1,
    });
  }
  if (s.hook < 6) {
    out.push({
      persona: `${who}, scrolling between meetings`,
      text: "Took a while to see where this was going. I almost scrolled past.",
      tone: "negative",
      line: Math.min(drop, lines.length),
    });
  }
  if (s.cta >= 6) {
    out.push({ persona: "Peer in the same field", text: "Good question at the end. Mine would be different, though.", tone: "positive", line: lines.length });
  } else {
    out.push({ persona: "Peer in the same field", text: "What happened next? Would love the details.", tone: "question", line: lines.length });
  }
  if (s.credibility < 5) {
    out.push({ persona: `${who}, skeptical`, text: "Sounds nice, but what actually changed? A number would help.", tone: "negative", line: 1 });
  }
  return out.slice(0, 4);
}

function verdictFor(rt: number[], drop: number, s: Scores, audience: string) {
  const who = audienceShort(audience);
  const end = rt[rt.length - 1] ?? 100;
  if (rt.length <= 2) return end >= 70 ? `Short enough that most ${who.toLowerCase()} read all of it.` : `${who} skim this in a second. Give them a reason to stop.`;
  if (s.hook < 6 && drop <= 3) return `${who} stop reading at line ${drop}, before they reach the point.`;
  if (end >= 45) return `Nearly half the room reads to the last line.`;
  if (end >= 30) return `About a third read to the end. The biggest drop is at line ${drop}.`;
  return `Most readers are gone by line ${drop}.`;
}

/** The full offline crowd test. */
export function simulateCrowd(text: string, audience: string, platform = "linkedin"): CrowdResult {
  const lines = splitLines(text);
  const scores = scorePost(text, audience);
  const readThrough = readThroughFor(lines, scores);
  const dropLine = biggestDrop(readThrough);
  return {
    source: "demo",
    audience,
    platform,
    lines,
    readThrough,
    dropLine,
    verdict: verdictFor(readThrough, dropLine, scores, audience),
    segments: segmentsFor(audience),
    comments: commentsFor(lines, scores, audience, dropLine),
    scores,
    suggestions: suggestionsFor(lines, scores, text),
    tags: tagVerdicts(text),
    bestTime: bestTimeFor(audience),
  };
}
