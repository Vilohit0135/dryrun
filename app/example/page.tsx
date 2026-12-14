import type { Metadata } from "next";
import { Suspense } from "react";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import ExampleDashboard from "@/components/dashboard/ExampleDashboard";

export const metadata: Metadata = {
  title: "Example dashboard",
  description: "Dry Run with an example user's channels: rehearse a post, see predictions against results, and preview the video studio.",
};

export default function ExamplePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="border-y border-seat-on/60 bg-seat-on/25">
          <p className="mx-auto max-w-6xl px-5 py-2.5 text-sm text-ink">
            An example with made-up data for a made-up person. The crowd, predictions and buttons work; nothing is posted or saved.
          </p>
        </div>
        <div className="mx-auto max-w-6xl px-5 py-8">
          <Suspense fallback={<p className="py-20 text-center text-muted">Loading the example dashboard…</p>}>
            <ExampleDashboard />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
