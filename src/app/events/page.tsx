import type { Metadata } from "next";
import { EventsListView } from "@/components/events/events-list-view";
import { CtaBanner } from "@/components/layout/cta-banner";
import { getEventsPageData } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Flagship biomedical engineering summits, clinical seminars, and prototype exhibitions hosted by IEEE EMBS Cairo University.",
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
        listHeading={data.listHeading}
        listSubtitle={data.listSubtitle}
        showStatusFilters={data.showStatusFilters}
      />

      <CtaBanner
        config={data.bottomCta}
        headingId="events-partner-heading"
      />
    </main>
  );
}
