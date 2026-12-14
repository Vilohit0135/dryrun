import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import AccuracyLine from "@/components/charts/AccuracyLine";
import { ButtonLink, SparkIcon } from "@/components/ui";
import { fmt } from "@/lib/format";
import { SAMPLE_PERSON, linkedInExample } from "@/lib/sample";
import { MarketModel } from "./MarketModel";

export const metadata: Metadata = {
  title: "Investor pitch",
  description:
    "Every other tool guesses how a post will do. Dry Run rehearses it with a simulated audience, then checks itself against real results and gets more accurate with every post. The problem, the product, why now, the market and the plan.",
};

const ex = linkedInExample();

const CHAPTERS = [
  { id: "problem", title: "The problem" },
  { id: "product", title: "The product" },
  { id: "different", title: "What sets us apart" },
  { id: "today", title: "Built and working" },
  { id: "why-now", title: "Why now" },
  { id: "market", title: "Market" },
  { id: "model", title: "Business model" },
  { id: "competition", title: "Competition" },
  { id: "moat", title: "Why we keep winning" },
  { id: "plan", title: "The plan" },
  { id: "risks", title: "Risks" },
  { id: "ask", title: "The ask" },
];

const n = (id: string) => CHAPTERS.findIndex((c) => c.id === id) + 1;

export default function PitchPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Cover />
        <Contents />
        <Problem />
        <Product />
        <Different />
        <Today />
        <WhyNow />
        <Market />
        <Model />
        <Competition />
        <Moat />
        <Plan />
        <Risks />
        <Ask />
      </main>
      <SiteFooter />
    </>
  );
}

function Chapter({ id, title, lead, dark }: { id: string; title: string; lead?: ReactNode; dark?: boolean }) {
  return (
    <div className="max-w-3xl">
      <p className={`text-[0.95rem] tabular ${dark ? "text-house-muted" : "text-muted"}`}>
        Chapter {n(id)} of {CHAPTERS.length}
      </p>
      <h2 id={id} className="mt-1 scroll-mt-24 font-display text-[2.2rem] leading-[1.05] font-semibold sm:text-[2.8rem]">
        {title}
      </h2>
      {lead && <div className={`mt-4 text-[1.1rem] leading-relaxed ${dark ? "text-house-ink/80" : "text-ink-2"}`}>{lead}</div>}
    </div>
  );
}

function Cover() {
  return (
    <section className="bg-house text-house-ink">
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-24 md:pt-28 md:pb-32">
        <p className="text-house-muted">Dry Run, investor pitch</p>
        <h1 className="mt-6 max-w-4xl font-display text-[2.8rem] leading-[1.02] font-semibold sm:text-[4.3rem]">
          Every tool guesses how a post will do. Dry Run checks its guesses against your real results.
        </h1>
        <p className="mt-8 max-w-2xl text-[1.2rem] leading-relaxed text-house-ink/80">
          A simulated crowd of your audience reads the post before anyone else does, shows where they stop, and suggests what to
          change. After you post, Dry Run compares its prediction with what actually happened and recalibrates, so the crowd gets
          more like your audience with every post.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/example" variant="light">
            See the working product
          </ButtonLink>
          <ButtonLink href="/rehearse" variant="outlineLight">
            Rehearse a LinkedIn post live
          </ButtonLink>
          <ButtonLink href="#ask" variant="outlineLight">
            Jump to the ask
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Contents() {
  return (
    <nav aria-label="Pitch contents" className="border-b border-rule bg-paper">
      <ol className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-5 py-4 text-[0.95rem]">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <Link href={`#${c.id}`} className="text-ink-2 hover:text-ink">
              <span className="tabular text-muted">{i + 1}</span> {c.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- 1. Problem ---------- */

function Problem() {
  const stats = [
    { n: "66M+", label: "people visit LinkedIn Jobs every week, and applications rose 45% in a year (LinkedIn, 2025)." },
    { n: "30%", label: "more applications per job seeker than before the pandemic, says LinkedIn's CEO (Fortune, Sept 2026)." },
    { n: "64M", label: "Americans freelanced in 2023, most of them finding work through being seen (Upwork)." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="problem"
        title="People who post to grow something guess every time"
        lead="What to say, how to open, which tags, when to post. The only feedback comes after posting, when a weak post has already been seen and ignored."
      />
      <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1.1fr]">
        <ul className="space-y-6">
          {stats.map((s) => (
            <li key={s.n} className="border-t-2 border-ink pt-5">
              <p className="font-display text-[2.6rem] leading-none font-semibold tabular">{s.n}</p>
              <p className="mt-2 text-ink-2">{s.label}</p>
            </li>
          ))}
        </ul>
        <div className="rounded-2xl border border-rule bg-paper p-6 sm:p-8">
          <h3 className="font-display text-[1.5rem] font-semibold">What today&apos;s tools give them</h3>
          <dl className="mt-5 divide-y divide-rule">
            {[
              ["Schedulers", "“Best time to post” from averages across everyone."],
              ["Prediction scores", "One number, trained on other people's posts."],
              ["Simulated audiences", "Reactions that are never checked against what really happened."],
              ["Algorithm advice", "“Use 3 hashtags”, “never post links”: folklore, rarely tested on your audience."],
            ].map(([t, d]) => (
              <div key={t} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold">{t}</dt>
                <dd className="text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <blockquote className="mt-14 border-l-4 border-seat-on pl-6">
        <p className="max-w-3xl font-display text-[1.7rem] leading-snug font-semibold sm:text-[2rem]">
          Simulated crowds alone aren&apos;t reliable. Pew found AI respondents “not a reliable stand-in” for people, and Adobe
          says its own simulator is “not a predictor of click-through rate or conversion.” The fix isn&apos;t a better simulator. It&apos;s
          checking every prediction.
        </p>
      </blockquote>
    </section>
  );
}

/* ---------- 2. Product ---------- */

function Product() {
  const flow = [
    { who: "AI", title: "Reacts", body: "500 simulated readers matched to the audience read line by line. Where they stop, likely comments, scores for opening, clarity, fit, credibility and call to action." },
    { who: "Code", title: "Predicts", body: "A small per-user model turns those scores into a reach range, starting from the person's own average post. The AI never produces the number." },
    { who: "You", title: "Post", body: "Approve the suggestions you like, then post now or schedule from the same screen, so Dry Run knows exactly what went out and when." },
    { who: "Code", title: "Learns", body: "Real results at 24 hours, 72 hours and 7 days. Every gap between prediction and result recalibrates that person's model." },
  ];
  return (
    <section className="border-y border-rule bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="product"
          title="The crowd explains. Your own model predicts. Every result corrects it."
          lead="Rehearse, post, measure, recalibrate. The loop is the product."
        />
        <ol className="mt-12 grid gap-4 md:grid-cols-4">
          {flow.map((f, i) => (
            <li key={f.title} className={`rounded-2xl p-6 ${f.who === "AI" ? "bg-ai-bg" : f.who === "Code" ? "bg-floor" : "bg-house text-house-ink"}`}>
              <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${f.who === "AI" ? "text-ai" : f.who === "You" ? "text-seat-on" : "text-muted"}`}>
                {f.who === "AI" && <SparkIcon className="size-4" />}
                {f.who === "Code" ? "Plain code" : f.who}
              </p>
              <h3 className="mt-1 font-display text-[1.6rem] font-semibold">
                {i + 1}. {f.title}
              </h3>
              <p className={`mt-2 ${f.who === "You" ? "text-house-ink/80" : "text-ink-2"}`}>{f.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-3xl text-ink-2">
          The design choice that makes it trustworthy: language models are good at explaining why a post works and poor at predicting
          exact numbers. So the AI explains, and a model fitted to the person&apos;s own history does the arithmetic, with a range
          that is honest about how sure it is.
        </p>
      </div>
    </section>
  );
}

/* ---------- 3. What sets us apart (computed from the example) ---------- */

function Different() {
  const { crowd, before, after, board } = ex;
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="different"
        title="Three things nobody else does together"
        lead={`Every figure below comes from the working product, run on our example user: ${SAMPLE_PERSON.name}, ${SAMPLE_PERSON.role.toLowerCase()}. Her history is made up; the code that reads it is real.`}
      />
      <div className="mt-14 space-y-16">
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h3 className="font-display text-[1.9rem] leading-tight font-semibold">Where readers stop, line by line</h3>
            <p className="mt-4 text-[1.05rem] text-ink-2">
              Not one score: the line that loses them. {SAMPLE_PERSON.firstName}&apos;s draft opens with a warm-up, and the crowd of job-seeking
              data analysts drops at line {crowd.dropLine}, before the result she wants them to see.
            </p>
          </div>
          <div className="rounded-2xl bg-house p-6 text-house-ink">
            <p className="text-sm text-house-muted">Share of 500 simulated readers still reading</p>
            <ol className="mt-4 space-y-2">
              {crowd.lines.slice(0, 6).map((l, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,1fr)_6rem_2.5rem] items-center gap-3 text-sm">
                  <span className={`truncate ${i + 1 === crowd.dropLine ? "text-seat-on" : ""}`}>{l}</span>
                  <span className="h-2 rounded-full bg-seat-off">
                    <span className="block h-full rounded-full bg-seat-on" style={{ width: `${crowd.readThrough[i]}%` }} />
                  </span>
                  <span className="tabular text-right">{crowd.readThrough[i]}%</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h3 className="font-display text-[1.9rem] leading-tight font-semibold">A fix, with its predicted effect</h3>
            <p className="mt-4 text-[1.05rem] text-ink-2">
              Each suggestion shows what it changes in her own model&apos;s prediction. She approves every change; nothing is rewritten
              in someone else&apos;s voice.
            </p>
          </div>
          <div className="rounded-2xl border border-rule bg-paper p-6">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ai">
              <SparkIcon className="size-4" /> {ex.opening?.title ?? "Move the result to the first line"}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted">Draft as written</p>
                <p className="font-display text-[2.2rem] font-semibold tabular">{fmt(before.likely)}</p>
                <p className="text-sm text-muted tabular">
                  {fmt(before.low)} to {fmt(before.high)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">With the fix</p>
                <p className="font-display text-[2.2rem] font-semibold text-good tabular">{fmt(after.likely)}</p>
                <p className="text-sm text-muted tabular">
                  {fmt(after.low)} to {fmt(after.high)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">Predicted impressions in 7 days. Best time for this audience: {crowd.bestTime.day} {crowd.bestTime.time}.</p>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h3 className="font-display text-[1.9rem] leading-tight font-semibold">Proof, on your own account</h3>
            <p className="mt-4 text-[1.05rem] text-ink-2">
              The scoreboard compares every prediction with the real result, and with the simplest honest baseline: guessing your
              average post. {SAMPLE_PERSON.firstName}&apos;s crowd started at {board.firstAccuracy}% and is now at {board.accuracy}%;
              guessing her average scores {board.baselineAccuracy}%.
            </p>
          </div>
          <div className="rounded-2xl border border-rule bg-paper p-6">
            <dl className="grid grid-cols-3 gap-4">
              <div>
                <dt className="text-sm text-muted">First posts</dt>
                <dd className="font-display text-[2rem] font-semibold tabular">{board.firstAccuracy}%</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Now</dt>
                <dd className="font-display text-[2rem] font-semibold text-cue tabular">{board.accuracy}%</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Average guess</dt>
                <dd className="font-display text-[2rem] font-semibold tabular">{board.baselineAccuracy}%</dd>
              </div>
            </dl>
            <AccuracyLine data={board.trend} height={150} title="Rolling accuracy, example user" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Built and working ---------- */

const BUILT = [
  "Live LinkedIn sign-in, posting and scheduling",
  "AI crowd on Claude, with an offline fallback",
  "Line-by-line read-through and likely comments",
  "Per-user prediction model with honest ranges",
  "Calibration after every result",
  "Accuracy scoreboard against your own average",
  "Exact LinkedIn preview with the “…more” cut-off",
  "Suggestions with predicted effect, applied in one click",
  "Themed dashboards for six channels (preview)",
  "Video studio: chat to an editable edit plan (preview)",
];

function Today() {
  return (
    <section className="bg-house text-house-ink">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:items-center md:py-28">
        <div>
          <Chapter
            id="today"
            dark
            title="Not a deck. A working product."
            lead="Open the example dashboard and apply the suggested opening: the prediction moves on the spot. Or connect your own LinkedIn and rehearse a real post."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/example" variant="light">
              Open the example dashboard
            </ButtonLink>
            <ButtonLink href="/rehearse" variant="outlineLight">
              Rehearse a post
            </ButtonLink>
          </div>
        </div>
        <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {BUILT.map((b) => (
            <li key={b} className="flex gap-2.5 border-t border-white/15 pt-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-seat-on" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 5. Why now ---------- */

function WhyNow() {
  const reasons = [
    {
      title: "Results became readable",
      body: "LinkedIn opened member post analytics to third parties on 8 July 2025, with a free approval form. Metricool and Oktopost already use it. Before that, closing the loop on personal profiles wasn't possible.",
    },
    {
      title: "Simulation got cheap, and its limits got measured",
      body: "Running 500 readers through a model costs cents. Research in 2025 and 2026 also showed exactly where it fails: homogenized opinions and weak numeric prediction. Calibration on real results is the known fix.",
    },
    {
      title: "Simulation already sells",
      body: "Reach (Artificial Societies, $5.35M seed led by Point72) charges $40 a month for LinkedIn simulation. Adobe sells simulation to enterprises. Buyers exist; proof of accuracy doesn't.",
    },
    {
      title: "Standing out got harder",
      body: "More applications per job and more posts per feed mean the first two lines decide everything. Rehearsing them is worth paying for.",
    },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter id="why-now" title="Why now" lead="The pieces arrived in the last eighteen months: readable results, cheap simulation, and buyers already paying for it." />
      <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {reasons.map((r) => (
          <div key={r.title} className="border-t-2 border-ink pt-5">
            <h3 className="font-display text-[1.5rem] font-semibold">{r.title}</h3>
            <p className="mt-2 text-[1.05rem] text-ink-2">{r.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 6. Market ---------- */

function Market() {
  return (
    <section className="border-y border-rule bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="market"
          title="Size it yourself"
          lead={
            <>
              <p>
                We serve people who post regularly to grow something: job seekers, consultants, founders, creators and small businesses.
                That&apos;s narrower than everyone with an account, and it&apos;s the group already paying for posting tools.
              </p>
              <p className="mt-3">We haven&apos;t borrowed a headline number. Move the inputs and the model updates.</p>
            </>
          }
        />
        <div className="mt-12">
          <MarketModel />
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. Business model ---------- */

const TIERS = [
  { title: "Free", price: "$0", body: "5 crowd tests a month, one channel, and the scoreboard. The way in, and the proof." },
  { title: "Pro", price: "About $29 a month", body: "Unlimited tests, every channel, scheduling, history import. Inside what people pay Taplio or Reach today.", primary: true },
  { title: "Team", price: "About $99 a month", body: "Several brands, each with its own calibrated crowd, plus client reports for agencies." },
  { title: "Test only", price: "Within Free and Pro", body: "Rehearse here, post with the scheduler you already have. Removes the switching cost." },
];

function Model() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="model"
        title="Subscription, priced inside what people already pay"
        lead="Proposed tiers, to be tested with pilot users. Cost to serve is mostly model calls; direct LinkedIn access is free, so margins don't depend on a reseller."
      />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TIERS.map((s) => (
          <div key={s.title} className={`flex flex-col rounded-2xl p-6 ${s.primary ? "bg-house text-house-ink" : "border border-rule bg-paper"}`}>
            <h3 className="font-display text-[1.35rem] font-semibold">{s.title}</h3>
            <p className={`mt-1 font-semibold ${s.primary ? "text-seat-on" : ""}`}>{s.price}</p>
            <p className={`mt-3 ${s.primary ? "text-house-ink/75" : "text-ink-2"}`}>{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 8. Competition ---------- */

type Mark = "yes" | "partly" | "no";
const CAPABILITIES = ["Simulated audience", "Where readers stop", "Predicted reach range", "Checks against real results", "Learns per user", "Several platforms"];
const RIVALS: { name: string; what: string; marks: Mark[]; gap: string; us?: boolean }[] = [
  { name: "Dry Run", what: "Rehearse, post, check, learn", marks: ["yes", "yes", "yes", "yes", "yes", "yes"], gap: "The whole loop, per user", us: true },
  { name: "Reach", what: "Artificial Societies, YC W25", marks: ["yes", "partly", "partly", "no", "no", "no"], gap: "LinkedIn only; no predicted-vs-actual loop found" },
  { name: "FeedHive", what: "Scheduler with engagement prediction", marks: ["no", "no", "partly", "no", "no", "yes"], gap: "Score trained on all users' text; prediction from $99 a month" },
  { name: "Adobe Simulate", what: "Enterprise brand intelligence", marks: ["yes", "no", "no", "no", "partly", "partly"], gap: "Enterprise only; “not a predictor of click-through”" },
  { name: "Taplio", what: "LinkedIn writing and scheduling", marks: ["no", "no", "no", "no", "no", "no"], gap: "Writing help, no audience or prediction" },
  { name: "Buffer, Hootsuite, Later", what: "Scheduling and analytics", marks: ["no", "no", "no", "no", "no", "yes"], gap: "Averages-based best times; no crowd" },
];

function MarkCell({ m }: { m: Mark }) {
  if (m === "yes")
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-good">
        <svg aria-hidden viewBox="0 0 16 16" className="size-4">
          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Yes
      </span>
    );
  if (m === "partly") return <span className="text-warn">Partly</span>;
  return <span className="text-muted">No</span>;
}

function Competition() {
  return (
    <section className="border-y border-rule bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="competition"
          title="Plenty of simulators. Nobody checks the simulation."
          lead="Simulated audiences are funded and selling. What none of them shows is whether the predictions came true for you."
        />
        <div className="mt-12 overflow-x-auto rounded-2xl border border-rule bg-paper">
          <table className="w-full min-w-[960px] text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-rule align-bottom">
                <th scope="col" className="w-[220px] p-4 font-semibold">
                  Who
                </th>
                {CAPABILITIES.map((c) => (
                  <th key={c} scope="col" className="p-4 font-semibold">
                    {c}
                  </th>
                ))}
                <th scope="col" className="p-4 font-semibold">
                  The gap
                </th>
              </tr>
            </thead>
            <tbody>
              {RIVALS.map((r) => (
                <tr key={r.name} className={`border-b border-rule last:border-b-0 ${r.us ? "bg-seat-on/25" : ""}`}>
                  <th scope="row" className="p-4 align-top font-normal">
                    <span className={`block font-semibold ${r.us ? "font-display text-[1.15rem]" : ""}`}>{r.name}</span>
                    <span className="text-sm text-muted">{r.what}</span>
                  </th>
                  {r.marks.map((m, i) => (
                    <td key={CAPABILITIES[i]} className="p-4 align-top">
                      <MarkCell m={m} />
                    </td>
                  ))}
                  <td className="p-4 align-top text-ink-2">{r.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted">
          Based on what each product says it does, researched December 2026. Whether Reach measures its own accuracy needs a direct
          product check in diligence.
        </p>
      </div>
    </section>
  );
}

/* ---------- 9. Moat ---------- */

const MOATS = [
  { title: "Each user's prediction record", body: "Every post adds a prediction, a result and a correction. It belongs to that user's crowd, and a new tool starts again from zero accuracy." },
  { title: "Patterns across users", body: "Anonymous, performance-only: which openings, formats and times work for which audiences on which platform. It makes every new user's first prediction better." },
  { title: "Several platforms in one loop", body: "A post rehearsed for LinkedIn, X and Instagram returns three results. LinkedIn or Meta won't build a crowd that works on each other's networks." },
  { title: "The scoreboard as the brand", body: "“84% accurate on my account” is something people share. A simulator that never checks itself can't say it." },
];

function Moat() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="moat"
        title="Why we keep winning once we're in"
        lead="A competitor can copy the simulator in a quarter. They can't copy a year of your predictions and results."
      />
      <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {MOATS.map((m) => (
          <div key={m.title} className="border-t-2 border-ink pt-5">
            <h3 className="font-display text-[1.5rem] font-semibold">{m.title}</h3>
            <p className="mt-2 text-[1.05rem] text-ink-2">{m.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 10. Plan ---------- */

const PHASES = [
  {
    when: "Done",
    title: "Proof of concept",
    status: "done" as const,
    items: ["LinkedIn sign-in, posting, scheduling", "AI crowd with read-through and comments", "Per-user prediction and calibration", "Scoreboard against the user's average", "Channel dashboards and video studio (preview)"],
  },
  {
    when: "Weeks 1 to 2",
    title: "Recruit and back-test",
    status: "next" as const,
    items: ["30 to 50 weekly posters: half job seekers, half consultants and founders", "Import their last 20 to 50 posts", "Back-test predictions on that history", "Apply for LinkedIn post analytics access"],
  },
  {
    when: "Weeks 3 to 6",
    title: "Run the loop",
    status: "next" as const,
    items: ["Every post through Dry Run", "Results at 24 hours, 72 hours and 7 days", "Track accepted suggestions and their results", "Price test with pilot users"],
  },
  {
    when: "After the pilot",
    title: "Expand",
    status: "later" as const,
    items: ["Instagram and X live", "Video crowd test and chat editing", "Team plans for agencies", "TikTok after its audit"],
  },
];

function Plan() {
  const measures = [
    "Prediction error per user, falling post by post",
    "Accuracy above the user's own average-post guess after about 10 posts",
    "Share of suggestions accepted",
    "Reach of posts that took suggestions vs posts that didn't",
    "Users still posting through Dry Run at 30 and 90 days",
  ];
  return (
    <section className="border-y border-rule bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter id="plan" title="Six weeks to prove the loop" lead="The product exists. The pilot answers one question: does the crowd get measurably closer to each user's real results?" />
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((p) => (
            <li key={p.title} className={`rounded-2xl p-6 ${p.status === "done" ? "bg-house text-house-ink" : p.status === "next" ? "border-2 border-ink bg-paper" : "border border-rule bg-floor"}`}>
              <p className={`text-sm font-semibold ${p.status === "done" ? "text-seat-on" : "text-muted"}`}>{p.when}</p>
              <h3 className="mt-1 font-display text-[1.45rem] font-semibold">{p.title}</h3>
              <ul className={`mt-3 space-y-1.5 text-[0.95rem] ${p.status === "done" ? "text-house-ink/80" : "text-ink-2"}`}>
                {p.items.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden className={`mt-2 size-1.5 shrink-0 rounded-full ${p.status === "done" ? "bg-seat-on" : "bg-ink-2"}`} />
                    {i}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="font-display text-[1.5rem] font-semibold">How we&apos;ll know it works</h3>
            <ul className="mt-3 space-y-2 text-ink-2">
              {measures.map((m) => (
                <li key={m} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-cue" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-[1.5rem] font-semibold">How we reach users</h3>
            <p className="mt-3 text-ink-2">
              Job seekers first: they are numerous, motivated and post on a deadline. Consultants and founders second: they post for
              years and retain. Both share their scoreboards on the platform they post to, which is the distribution.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 11. Risks ---------- */

const RISKS = [
  { risk: "Early predictions are far off", answer: "Show ranges, not exact numbers. Import 20 to 50 past posts at sign-up and back-test, so the model is calibrated before the first prediction." },
  { risk: "Reach adds a learning loop", answer: "Move fast, go multi-platform, and make the scoreboard the brand. Their simulator is LinkedIn-only today." },
  { risk: "LinkedIn approval is slow", answer: "Posting is self-serve today. Results are entered by hand or uploaded from LinkedIn's export until the analytics approval arrives." },
  { risk: "Results are noisy", answer: "One viral repost shouldn't move the model much. It learns in small steps from many posts, and reports a hit rate as well as accuracy." },
  { risk: "Users expect virality", answer: "We never promise reach. The pitch to users is better odds and fewer weak posts, with the proof on the scoreboard." },
  { risk: "AI rewrites sound generic", answer: "Suggestions reuse the user's own words, and nothing changes without their approval." },
  { risk: "Privacy", answer: "We read post results only, never messages or followers' personal data." },
];

function Risks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter id="risks" title="What could go wrong, and our answer" />
      <dl className="mt-12 divide-y divide-rule border-y border-rule">
        {RISKS.map((r) => (
          <div key={r.risk} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr] md:gap-10">
            <dt className="font-display text-[1.3rem] font-semibold">{r.risk}</dt>
            <dd className="text-[1.05rem] text-ink-2">{r.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- 12. Ask ---------- */

const ASKS = [
  { title: "Prove the loop with 50 posters", body: "Six weeks, real LinkedIn posts, and prediction error below each user's own average-post guess within about ten posts." },
  { title: "Open the direct data path", body: "LinkedIn post analytics approval, then Instagram and X, so results arrive automatically and margins don't depend on a reseller." },
  { title: "Ship the video crowd test", body: "Second-by-second retention prediction and chat editing, checked against real retention: the richest learning signal there is." },
];

function Ask() {
  return (
    <section className="bg-house text-house-ink">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="ask"
          dark
          title="Back the post predictor that proves itself"
          lead="The product works. Simulation is already selling. Your investment takes Dry Run from proof of concept to measured accuracy on real accounts."
        />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {ASKS.map((a, i) => (
            <li key={a.title} className="border-t-2 border-seat-on pt-5">
              <p className="font-display text-[1.6rem] font-semibold text-seat-on tabular">{i + 1}</p>
              <h3 className="mt-1 font-display text-[1.45rem] font-semibold">{a.title}</h3>
              <p className="mt-2 text-house-ink/75">{a.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-16 max-w-3xl font-display text-[1.8rem] leading-snug font-semibold sm:text-[2.2rem]">
          Every other tool guesses how your post will do. Dry Run rehearses it with your audience, then checks itself against your real
          results, and gets better every time you post.
        </p>
        <p className="mt-4 text-house-muted">
          Our example user, after 24 posts: crowd accuracy up from {ex.board.firstAccuracy}% to {ex.board.accuracy}%, against{" "}
          {ex.board.baselineAccuracy}% for guessing her average post.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/example" variant="light">
            See the working product
          </ButtonLink>
          <ButtonLink href="/" variant="outlineLight">
            Read the product page
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
