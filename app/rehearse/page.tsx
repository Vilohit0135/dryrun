import type { Metadata } from "next";
import { Suspense } from "react";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import RehearseApp from "@/components/rehearse/RehearseApp";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Rehearse a post",
  description: "Connect LinkedIn, run a crowd test on your draft, post or schedule it, and check the prediction against your real results.",
};

export default function RehearsePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-5 py-8">
          <Suspense
            fallback={
              <p className="flex items-center justify-center gap-2 py-20 text-muted">
                <Spinner /> Loading…
              </p>
            }
          >
            <RehearseApp />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
