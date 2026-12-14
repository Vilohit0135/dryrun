import Link from "next/link";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-[1.35rem] font-semibold inline-flex items-center gap-2 whitespace-nowrap ${className}`}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="4" cy="12" r="2.4" fill="var(--seat-on)" />
        <circle cx="9" cy="13.5" r="2.4" fill="var(--seat-on)" />
        <circle cx="14" cy="12" r="2.4" fill="currentColor" opacity="0.35" />
        <rect x="3" y="3" width="12" height="2.4" rx="1.2" fill="currentColor" />
      </svg>
      Dry Run
    </span>
  );
}

export default function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-6xl px-5 py-5 flex items-center justify-between gap-4">
      <Link href="/" aria-label="Dry Run home">
        <Wordmark />
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3 text-[0.95rem]">
        <Link href="/#how" className="hidden md:inline px-2 py-1 text-ink-2 hover:text-ink">
          How it works
        </Link>
        <Link href="/example" className="hidden sm:inline px-2 py-1 text-ink-2 hover:text-ink">
          Example dashboard
        </Link>
        <Link href="/pitch" className="whitespace-nowrap rounded-full bg-seat-on/60 px-3 py-1.5 font-medium text-ink hover:bg-seat-on">
          <span className="sm:hidden">Pitch</span>
          <span className="hidden sm:inline">Investor pitch</span>
        </Link>
        <Link href="/rehearse" className="whitespace-nowrap rounded-full bg-cue px-4 py-2 font-medium text-white hover:bg-cue-hover">
          <span className="sm:hidden">Rehearse</span>
          <span className="hidden sm:inline">Rehearse a post</span>
        </Link>
      </nav>
    </header>
  );
}
