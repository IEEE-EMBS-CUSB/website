import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventsListView } from "@/components/events/events-list-view";
import { getEventsPageData } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events & CUBES",
  description:
    "CUBES Biomedical Engineering Summit, clinical seminars, and prototype exhibitions hosted by IEEE EMBS Cairo University.",
};

export default async function EventsPage() {
  const data = await getEventsPageData();

  return (
    <main id="main-content" className="flex-1 bg-white">
      <EventsListView
        events={data.events}
        ongoingBanner={data.ongoingBanner}
        title={data.title}
        subtitle={data.subtitle}
      />

      <section
        aria-labelledby="events-partner-heading"
        className="border-t border-border bg-[var(--paper)]"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-5 py-14 desktop:flex-row desktop:items-center desktop:px-8 desktop:py-16">
          <div className="space-y-4">
            <Image
              src="/images/cubes-logo.png"
              alt="CUBES Summit"
              width={165}
              height={49}
              className="h-9 w-auto object-contain"
            />
            <div>
              <h2
                id="events-partner-heading"
                className="text-xl font-extrabold tracking-[-0.02em] text-ieee-navy desktop:text-[1.6rem]"
              >
                Speak at or sponsor a chapter event
              </h2>
              <p className="mt-2 max-w-[56ch] text-base leading-[1.68] text-muted-foreground">
                Clinicians, hospital engineers, and medical technology teams can
                reach our Public Relations and Fund Raising team directly.
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-ieee-navy px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-ieee-blue motion-reduce:transition-none"
          >
            <span>Contact our partners team</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
