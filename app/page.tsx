import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import HouseDemo from "@/components/site/HouseDemo";
import AccuracyLine from "@/components/charts/AccuracyLine";
import { CHANNELS } from "@/lib/channels";

const STEPS = [
  {
    title: "Write once",
    body: "See exactly how it lands on each platform: LinkedIn's “see more” cut-off, X's character limit, Instagram's crop.",
  },
  {
    title: "Pick who's reading",
    body: "“Recruiters in tech” or “local parents in Austin”. Switch audiences to compare.",
  },
  {
    title: "The crowd reacts",
    body: "500 simulated readers matched to that audience. Where they stop, what they'd comment, and a predicted reach range.",
  },
  {
    title: "Fix what loses them",
    body: "Opening rewrites, tags that help or do nothing, and the best time for that audience. You approve every change.",
  },
  {
    title: "Post or schedule",
    body: "From the same screen, so Dry Run knows exactly what went out and when.",
  },
  {
    title: "Check and learn",
    body: "Real results at 24 hours, 72 hours and 7 days, set against the prediction. Your crowd recalibrates.",
  },
];

const ACCURACY_EXAMPLE = [61, 63, 62, 67, 70, 69, 73, 76, 78, 80, 82, 84].map(
  (v, i) => ({
    label: `Week ${i + 1}`,
    value: v,
  }),
);

const AUDIENCES = [
  {
    who: "Job seekers",
    why: "Get seen by recruiters and hiring managers",
    where: "LinkedIn",
  },
  {
    who: "Consultants, coaches and freelancers",
    why: "Posts bring in clients",
    where: "LinkedIn, X, Instagram",
  },
  {
    who: "Creators",
    why: "Reach is their income",
    where: "Instagram, TikTok, YouTube, X",
  },
  {
    who: "Small business owners",
    why: "Posts bring in customers",
    where: "Instagram, Facebook",
  },
  { who: "Founders", why: "Launches and hiring", where: "LinkedIn, X" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-8 pb-16">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
            <h1 className="font-display text-[2.7rem] sm:text-[4rem] leading-[0.98] font-semibold max-w-[13ch]">
              Rehearse every post before anyone sees it.
            </h1>
            <div>
              <p className="text-lg text-ink-2 max-w-[34rem] leading-relaxed">
                Dry Run seats a simulated crowd of your audience, shows you
                where they stop reading and tells you what to change. After you
                post, it checks its prediction against your real results, so
                every rehearsal gets closer to the real thing.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/rehearse"
                  className="rounded-full bg-cue px-5 py-3 font-medium text-white hover:bg-cue-hover"
                >
                  Rehearse a LinkedIn post
                </Link>
                <Link
                  href="/pitch"
                  className="rounded-full px-5 py-3 font-medium text-ink ring-1 ring-ink/20 hover:bg-white"
                >
                  Read the pitch
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-10">
            <HouseDemo />
          </div>
        </section>

        {/* Problem */}
        <section className="bg-paper border-y border-rule">
          <div className="mx-auto max-w-6xl px-5 py-14 grid gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
              Everyone who posts to grow something is guessing.
            </h2>
            <ul className="grid gap-6 sm:grid-cols-3 text-ink-2 leading-relaxed">
              <li>
                <p className="font-semibold text-ink">
                  Every choice is a guess
                </p>
                <p className="mt-1">
                  What to say, how to open, which tags to use, when to post.
                </p>
              </li>
              <li>
                <p className="font-semibold text-ink">
                  Feedback comes too late
                </p>
                <p className="mt-1">
                  You find out after posting, when a weak post has already been
                  seen and ignored.
                </p>
              </li>
              <li>
                <p className="font-semibold text-ink">
                  Tools never check themselves
                </p>
                <p className="mt-1">
                  Scores are trained on everyone&apos;s posts. None of them
                  check whether they were right about yours.
                </p>
              </li>
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl px-5 py-16 scroll-mt-6">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">
            How a dry run works
          </h2>
          <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.25rem_1fr] gap-3">
                <span className="font-display tabular text-2xl font-semibold text-cue leading-none pt-0.5">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-lg">{s.title}</h3>
                  <p className="mt-1 text-ink-2 leading-relaxed">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* It checks itself */}
        <section className="bg-paper border-y border-rule">
          <div className="mx-auto max-w-6xl px-5 py-16 grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                The only post predictor that checks itself on your account.
              </h2>
              <p className="mt-4 text-ink-2 leading-relaxed max-w-[34rem]">
                Other tools give everyone the same crowd. Yours is built from
                your own history: each post you publish is measured against the
                prediction, and the crowd adjusts who it contains and how
                strongly each kind of post lands with them.
              </p>
              <div className="mt-8 rounded-2xl border border-rule bg-floor/60 p-5 max-w-md">
                <p className="text-sm text-muted">After posting (example)</p>
                <p className="mt-2 font-display text-2xl font-semibold tabular">
                  We predicted 4,200. You got 4,650.
                </p>
                <div className="mt-4" aria-hidden="true">
                  <div className="relative h-2 rounded-full bg-rule">
                    <div
                      className="absolute inset-y-0 rounded-full bg-cue/25"
                      style={{ left: "22%", right: "26%" }}
                    />
                    <div
                      className="absolute -top-1 h-4 w-0.5 bg-cue"
                      style={{ left: "47%" }}
                    />
                    <div
                      className="absolute -top-1.5 h-5 w-1.5 rounded-full bg-good"
                      style={{ left: "53%" }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted tabular">
                    <span>Range 3,100 to 5,600</span>
                    <span className="text-good font-medium">
                      Inside the range
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <p className="font-semibold">
                Your crowd&apos;s accuracy, first 12 weeks
              </p>
              <p className="text-sm text-muted">
                Example account. Accuracy = how close the prediction was to the
                real reach.
              </p>
              <div className="mt-4">
                <AccuracyLine
                  data={ACCURACY_EXAMPLE}
                  title="Crowd accuracy by week"
                  min={40}
                  max={100}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Channels */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                One draft, every channel.
              </h2>
              <p className="mt-4 text-ink-2 leading-relaxed">
                Each connected account gets its own dashboard in that
                platform&apos;s look, and its own crowd. Every post on every
                channel teaches Dry Run more about your audience.
              </p>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CHANNELS.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/example?tab=${c.id}`}
                    className="block rounded-xl border p-4 h-full hover:-translate-y-0.5 transition-transform"
                    style={{
                      background: c.theme.surface,
                      color: c.theme.ink,
                      borderColor: c.theme.border,
                    }}
                  >
                    <span
                      className="block h-1.5 w-10 rounded-full"
                      style={{ background: c.theme.gradient ?? c.theme.accent }}
                    />
                    <span className="mt-3 block font-semibold">{c.name}</span>
                    <span
                      className="block text-sm"
                      style={{ color: c.theme.muted }}
                    >
                      {c.status === "live"
                        ? "Live in the proof of concept"
                        : "Dashboard preview"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Video */}
        <section className="bg-house text-house-ink">
          <div className="mx-auto max-w-6xl px-5 py-16 grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-house-muted">Coming in phase 2</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold leading-tight">
                Video, rehearsed second by second.
              </h2>
              <p className="mt-4 text-house-muted leading-relaxed max-w-[34rem]">
                The crowd watches your video and shows where viewers leave. Tell
                the editor what to change in plain words, like “cut 0:02 to
                0:06, crossfade, put the result on screen”, and get an edit you
                can adjust on a timeline before you post.
              </p>
              <Link
                href="/example?tab=tiktok&view=studio"
                className="mt-7 inline-block rounded-full bg-seat-on px-5 py-3 font-medium text-house hover:brightness-95"
              >
                Preview the video studio
              </Link>
            </div>
            <RetentionTeaser />
          </div>
        </section>

        {/* Who */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">
            For people whose posts bring in work
          </h2>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="text-sm text-muted border-b border-rule">
                  <th className="py-2 pr-4 font-medium">Who</th>
                  <th className="py-2 pr-4 font-medium">Why it matters</th>
                  <th className="py-2 font-medium">Where they post</th>
                </tr>
              </thead>
              <tbody>
                {AUDIENCES.map((a) => (
                  <tr key={a.who} className="border-b border-rule">
                    <td className="py-3 pr-4 font-semibold">{a.who}</td>
                    <td className="py-3 pr-4 text-ink-2">{a.why}</td>
                    <td className="py-3 text-ink-2">{a.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Final call */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="rounded-3xl bg-cue text-white px-6 py-12 sm:px-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                Rehearse your next post.
              </h2>
              <p className="mt-2 text-white/80">
                Connect LinkedIn, write a draft and watch the crowd read it.
              </p>
            </div>
            <Link
              href="/rehearse"
              className="rounded-full bg-white px-6 py-3 font-medium text-cue hover:bg-floor text-center"
            >
              Start a dry run
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

/* A static sketch of the phase-2 video crowd: retention across a 30-second clip. */
function RetentionTeaser() {
  const pts = [100, 96, 88, 61, 55, 52, 50, 48, 47, 45, 44, 43, 41, 40, 38, 37];
  const w = 520;
  const h = 200;
  const x = (i: number) => 20 + (i * (w - 40)) / (pts.length - 1);
  const y = (v: number) => 20 + (h - 60) * (1 - v / 100);
  const line = pts.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <figure className="rounded-2xl bg-house-2 p-5">
      <figcaption className="text-sm text-house-muted">
        Viewers still watching, 30-second clip (sketch)
      </figcaption>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-3 w-full h-auto"
        role="img"
        aria-label="Retention drops sharply around 0:04, from 88% to 61%"
      >
        <rect
          x={x(2)}
          y={14}
          width={x(3) - x(2)}
          height={h - 48}
          fill="#ffc83d"
          opacity={0.14}
          rx={4}
        />
        <path d={line} fill="none" stroke="#ffc83d" strokeWidth={2} />
        <text x={x(3) + 8} y={y(61) - 8} fontSize="12" fill="#e9ebf5">
          Viewers leave at 0:04
        </text>
        {[0, 5, 10, 15].map((i) => (
          <text
            key={i}
            x={x(i)}
            y={h - 8}
            fontSize="11"
            fill="#9aa0c3"
            textAnchor="middle"
          >
            0:{String(i * 2).padStart(2, "0")}
          </text>
        ))}
      </svg>
      <div className="mt-3 rounded-xl bg-house px-4 py-3 text-sm">
        <p className="text-house-muted">Suggested fix</p>
        <p className="mt-0.5">
          Cut 0:02 to 0:06 and open with the result. Predicted: 61% still
          watching at 0:10, up from 45%.
        </p>
      </div>
    </figure>
  );
}
