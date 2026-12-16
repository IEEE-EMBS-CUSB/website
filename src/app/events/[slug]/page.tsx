import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  ExternalLink,
  Users,
} from "lucide-react";
import { EventAgenda } from "@/components/events/event-agenda";
import { EventGallery } from "@/components/events/event-gallery";
import {
  DEFAULT_EVENT_SECTION_ORDER,
  getEventBySlug,
  type EventSectionBlock,
  type EventSponsor,
} from "@/lib/events";
import { fetchPortalEventAvailability } from "@/lib/events-availability-api";
import { formatDisplayDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return { title: "Event not found" };
  }

  return {
    title: event.title,
    description: event.summary,
  };
}

function SponsorsBand({ sponsors }: { sponsors: readonly EventSponsor[] }) {
  return (
    <section
      aria-labelledby="event-sponsors-heading"
      className="border-t border-border bg-white"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
        <div className="pb-10">
          <h2
            id="event-sponsors-heading"
            className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
          >
            Sponsors &amp; Partners
          </h2>
          <p className="mt-2 max-w-[54ch] text-base leading-[1.68] text-muted-foreground">
            Academic institutions and industry partners supporting this event.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-x-8 gap-y-10 border-t border-border pt-10 sm:grid-cols-2 desktop:grid-cols-4">
          {sponsors.map((sponsor) => {
            const content = (
              <div className="flex h-full flex-col items-center justify-between gap-5 text-center">
                <div className="flex h-20 items-center justify-center">
                  <Image
                    src={sponsor.logoSrc}
                    alt={sponsor.name}
                    width={sponsor.width}
                    height={sponsor.height}
                    className="max-h-16 w-auto object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-embs-purple">
                    {sponsor.tier}
                  </p>
                  <p className="mt-0.5 font-heading text-sm font-bold text-ieee-navy">
                    {sponsor.name}
                  </p>
                </div>
              </div>
            );

            return (
              <li key={sponsor.id}>
                {sponsor.href ? (
                  <a
                    href={sponsor.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-full transition-opacity duration-200 hover:opacity-80 motion-reduce:transition-none"
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const showLogo =
    (event.sections.showLogo ?? true) && Boolean(event.branding.logoUrl);
  const showRegistration = event.sections.showRegistration ?? false;
  const showLogistics = event.sections.showLogistics ?? true;
  const showSessionsToggle = event.sections.showSessions ?? false;

  const shouldFetchAvailability =
    (showRegistration || showSessionsToggle) && Boolean(event.platformEventSlug);
  const availability = shouldFetchAvailability
    ? await fetchPortalEventAvailability(event.platformEventSlug)
    : null;

  const accentColor =
    event.branding.accentColor &&
    /^#[0-9a-fA-F]{6}$/.test(event.branding.accentColor)
      ? event.branding.accentColor
      : "#ffc627";

  const canRegister = Boolean(
    showRegistration &&
      availability?.isRegistrationOpen &&
      availability.registerUrl
  );

  const showOverview =
    (event.sections.showOverview ?? true) && event.storyParagraphs.length > 0;
  const showHighlights =
    (event.sections.showHighlights ?? true) && event.highlights.length > 0;
  const showDetailsRail = showLogo || showLogistics;
  const showAgenda =
    (event.sections.showAgenda ?? true) && event.agenda.length > 0;
  const showSessions =
    showSessionsToggle &&
    Boolean(availability?.hasSessions && availability.sessions.length > 0);
  const showSpeakers =
    (event.sections.showSpeakers ?? true) && event.speakers.length > 0;
  const showSponsors =
    (event.sections.showSponsors ?? true) && event.sponsors.length > 0;
  const showGallery =
    (event.sections.showGallery ?? false) && event.gallery.length > 0;
  const showFaq = (event.sections.showFaq ?? false) && event.faq.length > 0;

  const sectionOrder = event.sections.order ?? DEFAULT_EVENT_SECTION_ORDER;
  const overviewIncludedInOrder = sectionOrder.includes("overview");

  const renderDetailsRail = (horizontal: boolean) => {
    if (!showDetailsRail) return null;

    return (
      <aside
        data-slot="event-details-rail"
        aria-label="Event details"
        className={cn(
          horizontal
            ? "flex flex-col gap-8 desktop:flex-row desktop:items-center desktop:justify-between"
            : "flex flex-col gap-7 desktop:sticky desktop:top-28 desktop:col-span-5 desktop:self-start desktop:border-l desktop:border-border desktop:pl-12"
        )}
      >
        {showLogo && event.branding.logoUrl && (
          <div className={cn(!horizontal && "pb-1")}>
            <Image
              src={event.branding.logoUrl}
              alt={`${event.title} logo`}
              width={200}
              height={80}
              className="h-11 w-auto max-w-[200px] object-contain desktop:h-14"
            />
          </div>
        )}

        {showLogistics && (
          <dl
            className={cn(
              horizontal
                ? "grid flex-1 grid-cols-1 gap-6 sm:grid-cols-3"
                : cn(
                    "space-y-5",
                    showLogo && "border-t border-border pt-7"
                  )
            )}
          >
            <div>
              <dt className="text-sm font-semibold text-muted-foreground">
                Date
              </dt>
              <dd className="mt-1 font-heading text-base font-bold text-ieee-navy tabular-nums">
                {event.dateLabel}
              </dd>
            </div>

            <div>
              <dt className="text-sm font-semibold text-muted-foreground">
                Schedule
              </dt>
              <dd className="mt-1 font-heading text-base font-bold text-ieee-navy">
                {event.timeLabel}
              </dd>
            </div>

            <div>
              <dt className="text-sm font-semibold text-muted-foreground">
                Venue
              </dt>
              <dd className="mt-1">
                {event.locationUrl ? (
                  <a
                    href={event.locationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 font-heading text-base font-bold text-ieee-blue underline-offset-4 transition-colors duration-200 hover:text-ieee-navy hover:underline motion-reduce:transition-none"
                  >
                    <span>{event.venue}</span>
                    <ExternalLink
                      className="mt-1 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <span className="font-heading text-base font-bold text-ieee-navy">
                    {event.venue}
                  </span>
                )}
              </dd>
            </div>

            {showRegistration && (
              <div className={cn(!horizontal && "border-t border-border pt-5")}>
                <dt className="text-sm font-semibold text-muted-foreground">
                  Registration
                </dt>
                <dd className="mt-1 text-base font-semibold text-ieee-navy tabular-nums">
                  {canRegister && availability ? (
                    availability.registrationDeadline ? (
                      <>
                        Open through{" "}
                        {formatDisplayDate(
                          availability.registrationDeadline.slice(0, 10)
                        )}
                      </>
                    ) : (
                      "Open on Member Portal"
                    )
                  ) : (
                    <span className="text-muted-foreground">
                      {availability?.registrationClosedReason ??
                        "Opening soon"}
                    </span>
                  )}
                </dd>
              </div>
            )}
          </dl>
        )}
      </aside>
    );
  };

  const renderOverviewBand = () => {
    const hasEditorialContent = showOverview || showHighlights;
    if (!hasEditorialContent && !showDetailsRail) return null;

    return (
      <section
        key="overview"
        aria-labelledby={showOverview ? "event-overview-heading" : undefined}
        aria-label={!showOverview ? "Event overview and details" : undefined}
        className="bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-5 py-16 desktop:px-8 desktop:py-24">
          {hasEditorialContent ? (
            <div className="grid grid-cols-1 gap-12 desktop:grid-cols-12 desktop:gap-14">
              <div
                className={cn(
                  "space-y-10",
                  showDetailsRail ? "desktop:col-span-7" : "desktop:col-span-12"
                )}
              >
                {showOverview && (
                  <div className="space-y-4">
                    <h2
                      id="event-overview-heading"
                      className="text-balance text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-ieee-navy"
                    >
                      {event.sections.overviewHeading ?? "About this event"}
                    </h2>
                    {event.storyParagraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        className="max-w-[60ch] text-base leading-[1.78] text-foreground/84"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {showHighlights && (
                  <div className="border-t border-border pt-8">
                    <h3 className="font-heading text-lg font-extrabold text-ieee-navy">
                      Highlights
                    </h3>
                    <div className="mt-4 divide-y divide-border border-b border-border">
                      {event.highlights.map((pillar) => (
                        <div key={pillar.id} className="py-4 first:pt-2">
                          <h4 className="font-heading text-base font-bold text-ieee-navy">
                            {pillar.title}
                          </h4>
                          <p className="mt-1 max-w-[58ch] text-base leading-[1.68] text-muted-foreground">
                            {pillar.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {renderDetailsRail(false)}
            </div>
          ) : (
            renderDetailsRail(true)
          )}
        </div>
      </section>
    );
  };

  const renderSection = (block: EventSectionBlock): ReactNode => {
    switch (block) {
      case "overview":
        return renderOverviewBand();

      case "gallery":
        if (!showGallery) return null;
        return (
          <EventGallery
            key="gallery"
            photos={event.gallery}
            eventTitle={event.title}
            heading={event.sections.galleryHeading}
            subtitle={event.sections.gallerySubtitle}
          />
        );

      case "agenda":
        if (!showAgenda) return null;
        return (
          <div
            key="agenda"
            className="border-t border-border bg-[var(--paper)] py-14 desktop:py-20"
          >
            <div className="mx-auto max-w-[1200px] px-5 desktop:px-8">
              <EventAgenda items={event.agenda} accentColor={accentColor} />
            </div>
          </div>
        );

      case "sessions":
        if (!showSessions || !availability) return null;
        return (
          <section
            key="sessions"
            aria-labelledby="event-sessions-heading"
            className="border-t border-border bg-white"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
              <div className="pb-8">
                <h2
                  id="event-sessions-heading"
                  className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
                >
                  Sessions &amp; Workshops
                </h2>
                <p className="mt-2 max-w-[56ch] text-base leading-[1.68] text-muted-foreground">
                  {availability.isBookingOpen
                    ? "Reserve individual workshop or clinic seats after completing event registration."
                    : "Session booking is currently closed."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {availability.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col justify-between rounded-xl border border-border bg-[var(--paper)]/55 p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-embs-purple">
                          {session.category}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 font-semibold tabular-nums",
                            session.isFull
                              ? "text-destructive"
                              : "text-embs-teal-deep"
                          )}
                        >
                          <Users className="size-3.5" aria-hidden="true" />
                          {session.isFull
                            ? "Full"
                            : `${session.remainingSlots} left`}
                        </span>
                      </div>

                      <h3 className="mt-2 font-heading text-lg font-bold text-ieee-navy">
                        {session.name}
                      </h3>

                      {session.durationMinutes > 0 && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                          <Clock
                            className="size-3.5 text-embs-purple"
                            aria-hidden="true"
                          />
                          <span>
                            {session.durationMinutes} min
                            {session.slotDurationMinutes > 0
                              ? ` · ${session.slotDurationMinutes}-min slots`
                              : ""}
                          </span>
                        </p>
                      )}

                      {session.description && (
                        <p className="mt-2.5 text-base leading-[1.65] text-muted-foreground">
                          {session.description}
                        </p>
                      )}
                    </div>

                    {!session.isFull && availability.isBookingOpen && (
                      <div className="mt-5 border-t border-border pt-4">
                        <a
                          href={session.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-embs-purple px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-embs-purple-deep motion-reduce:transition-none"
                        >
                          <span>
                            {session.slotDurationMinutes > 0
                              ? "Choose Time Slot"
                              : "Book Seat"}
                          </span>
                          <ArrowUpRight
                            className="size-4"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "speakers":
        if (!showSpeakers) return null;
        return (
          <section
            key="speakers"
            aria-labelledby="event-speakers-heading"
            className="border-t border-border bg-white"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
              <h2
                id="event-speakers-heading"
                className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
              >
                Featured speakers
              </h2>
              <ul className="mt-8 grid grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-2 desktop:grid-cols-3">
                {event.speakers.map((speaker) => (
                  <li key={speaker.id}>
                    <p className="font-heading text-lg font-bold text-ieee-navy">
                      {speaker.name}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-embs-purple">
                      {speaker.title}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {speaker.organization}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );

      case "sponsors":
        if (!showSponsors) return null;
        return <SponsorsBand key="sponsors" sponsors={event.sponsors} />;

      case "faq":
        if (!showFaq) return null;
        return (
          <section
            key="faq"
            aria-labelledby="event-faq-heading"
            className="border-t border-border bg-white"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
              <h2
                id="event-faq-heading"
                className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
              >
                Frequently asked questions
              </h2>
              <dl className="mt-6 divide-y divide-border border-y border-border">
                {event.faq.map((entry) => (
                  <div key={entry.id} className="py-5">
                    <dt className="font-heading text-base font-bold text-ieee-navy">
                      {entry.question}
                    </dt>
                    <dd className="mt-2 max-w-[65ch] text-base leading-[1.68] text-muted-foreground">
                      {entry.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <main id="main-content" className="flex-1 bg-white">
      {/* Full-bleed photographic hero with above-the-fold Back link and single primary CTA */}
      <section
        data-slot="event-banner"
        aria-labelledby="event-detail-heading"
        className="relative flex min-h-[70svh] flex-col justify-between overflow-hidden bg-ieee-navy desktop:min-h-[78svh]"
      >
        {event.branding.headerImageUrl && (
          <Image
            src={event.branding.headerImageUrl}
            alt={event.branding.headerImageAlt ?? event.title}
            fill
            preload
            sizes="100vw"
            style={
              event.branding.headerImagePosition
                ? { objectPosition: event.branding.headerImagePosition }
                : undefined
            }
            className="object-cover"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,18,40,0.62)_0%,rgba(0,22,48,0.26)_38%,rgba(0,22,48,0.88)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(104deg,rgba(0,22,48,0.88)_0%,rgba(0,32,68,0.52)_48%,transparent_84%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-28 desktop:px-8 desktop:pt-32">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/82 transition-colors duration-200 hover:text-white motion-reduce:transition-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to events</span>
          </Link>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-16 pb-14 desktop:px-8 desktop:pb-20">
          <h1
            id="event-detail-heading"
            className="max-w-[16ch] text-balance text-[clamp(2.65rem,5.6vw,4.75rem)] leading-[0.96] font-extrabold tracking-[-0.04em] text-white"
          >
            {event.title}
          </h1>
          <p className="mt-4 max-w-[54ch] text-base leading-[1.68] text-white/86 desktop:text-[1.06rem]">
            {event.tagline}
          </p>

          {canRegister && availability && (
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href={availability.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-cubes-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span>Register</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>

              {availability.remainingRegistrations !== null &&
                availability.maxRegistrations !== null && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/84 tabular-nums">
                    <Users
                      className="size-4 text-cubes-gold"
                      aria-hidden="true"
                    />
                    <span>
                      {availability.remainingRegistrations} of{" "}
                      {availability.maxRegistrations} seats left
                    </span>
                  </p>
                )}
            </div>
          )}
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-10 h-1"
          style={{ backgroundColor: accentColor }}
        />
      </section>

      {/* If Sanity removed "overview" from order, still render the details rail cleanly when enabled */}
      {!overviewIncludedInOrder && showDetailsRail && (
        <section
          aria-label="Event details"
          className="border-b border-border bg-white"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-12 desktop:px-8">
            {renderDetailsRail(true)}
          </div>
        </section>
      )}

      {/* Unified composable Sanity sections in configured order */}
      {sectionOrder.map((block) => renderSection(block))}
    </main>
  );
}
