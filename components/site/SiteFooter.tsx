import Link from "next/link";
import { Wordmark } from "./SiteHeader";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-rule">
      <div className="mx-auto max-w-6xl px-5 py-8 flex flex-col sm:flex-row gap-4 sm:items-center justify-between text-sm text-muted">
        <Wordmark className="text-ink text-base" />
        <p>Proof of concept. Sample figures on this site are illustrations, not results.</p>
        <nav className="flex gap-4">
          <Link href="/example" className="hover:text-ink">
            Example
          </Link>
          <Link href="/pitch" className="hover:text-ink">
            Pitch
          </Link>
          <Link href="/rehearse" className="hover:text-ink">
            Rehearse
          </Link>
        </nav>
      </div>
    </footer>
  );
}
