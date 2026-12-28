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
import { EventHeader } from "@/components/events/event-header";
import { CtaBanner } from "@/components/layout/cta-banner";
import { buildEventHeroScrims } from "@/lib/banner-scrim";
import { getSiteSettings } from "@/lib/cms/site-settings";
import type { EventSectionBlock, EventSponsor } from "@/lib/cms/types";
import { buildEventSectionNavigation } from "@/lib/event-nav";
import { resolveEventHeroLayout } from "@/lib/event-media";
import { getEventBySlug } from "@/lib/events";
import {
  fetchPortalEventAvailability,
  resolveEventRegistration,
} from "@/lib/events-availability-api";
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

  const ogImage = event.branding.headerImageUrl ?? event.coverImage.src;

  return {
    title: event.title,
    description: event.summary,
    openGraph: {
      title: event.title,
      description: event.summary,
      images: ogImage
        ? [
            {
              url: ogImage,
              alt: event.branding.headerImageAlt ?? event.coverImage.alt,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description: event.summary,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

function SponsorsBand({
  id,
  headingId = "event-sponsors-heading",
  heading = "Sponsors & Partners",
  subtitle = "Academic institutions and industry partners supporting this event.",
  sponsors,
}: {
  id?: string;
  headingId?: string;
  heading?: string;
  subtitle?: string;
  sponsors: readonly EventSponsor[];
}) {
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-24 border-t border-border bg-white desktop:scroll-mt-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
        <div className="pb-10">
          <h2
            id={headingId}
            className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
          >
            {heading}
          </h2>
          {subtitle && (
            <p className="mt-2 max-w-[54ch] text-base leading-[1.68] text-muted-foreground">
              {subtitle}
            </p>
          )}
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
  const [event, settings] = await Promise.all([
    getEventBySlug(slug),
    getSiteSettings(),
  ]);

  if (!event) {
    notFound();
  }

  const showBackLink = event.showBackLink ?? true;
  const showLogo = (event.showLogo ?? true) && Boolean(event.branding.logoUrl);
  const showRegistration = event.showRegistration ?? false;
  const showLogistics = event.showLogistics ?? true;
  const hasSessionsBlock = event.sections.some(
    (block) => block._type === "sessionsBlock"
  );

  const registration = resolveEventRegistration({
    registrationUrl: event.registrationUrl,
    platformEventSlug: event.platformEventSlug,
  });
  const portalSlug = registration?.isPortalEvent ? registration.slug : null;
  const shouldFetchAvailability =
    (showRegistration || hasSessionsBlock) && Boolean(portalSlug);
  const availability = shouldFetchAvailability
    ? await fetchPortalEventAvailability(portalSlug)
    : null;

  const accentColor =
    event.branding.accentColor &&
    /^#[0-9a-fA-F]{6}$/.test(event.branding.accentColor)
      ? event.branding.accentColor
      : "#ffc627";
  const heroScrims = buildEventHeroScrims(event.branding.gradientColor);
  const heroLayout = resolveEventHeroLayout({
    layout: event.branding.heroLayout,
    width: event.branding.headerImageWidth,
    height: event.branding.headerImageHeight,
  });
  const isPosterHero =
    heroLayout === "poster" && Boolean(event.branding.headerImageUrl);

  let canRegister = false;
  let registerUrl: string | null = null;
  if (showRegistration) {
    if (registration?.isPortalEvent) {
      if (availability?.isRegistrationOpen && availability.registerUrl) {
        canRegister = true;
        registerUrl = availability.registerUrl;
      }
    } else if (registration?.directUrl) {
      canRegister = true;
      registerUrl = registration.directUrl;
    }
  }

  const showDetailsRail = showLogo || showLogistics;
  const firstOverviewKey = event.sections.find(
    (block) => block._type === "overviewBlock"
  )?._key;
  const hasRenderableSessions = Boolean(
    availability?.hasSessions && availability.sessions.length > 0
  );
  const { anchorIdsByKey, navItems } = buildEventSectionNavigation({
    sections: event.sections,
    firstOverviewKey,
    showDetailsRail,
    hasRenderableSessions,
  });
  const showEmbsLogo = event.header?.showEmbsLogo ?? true;
  const extraLogos = event.header?.logos ?? [];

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
                      "Open on Event Portal"
                    )
                  ) : canRegister ? (
                    "Open"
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

  const renderSection = (block: EventSectionBlock): ReactNode => {
    const sectionId = anchorIdsByKey[block._key];

    switch (block._type) {
      case "overviewBlock": {
        const hasParagraphs = block.paragraphs.length > 0;
        const highlights = block.highlights ?? [];
        const hasHighlights =
          (block.showHighlights ?? true) && highlights.length > 0;
        const attachRail = block._key === firstOverviewKey && showDetailsRail;

        if (!hasParagraphs && !hasHighlights && !attachRail) return null;

        return (
          <section
            key={block._key}
            id={sectionId}
            aria-labelledby={
              hasParagraphs ? `event-overview-${block._key}` : undefined
            }
            aria-label={!hasParagraphs ? "Event overview and details" : undefined}
            className="scroll-mt-24 bg-white desktop:scroll-mt-28"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-16 desktop:px-8 desktop:py-24">
              {hasParagraphs || hasHighlights ? (
                <div className="grid grid-cols-1 gap-12 desktop:grid-cols-12 desktop:gap-14">
                  <div
                    className={cn(
                      "space-y-10",
                      attachRail ? "desktop:col-span-7" : "desktop:col-span-12"
                    )}
                  >
                    {hasParagraphs && (
                      <div className="space-y-4">
                        <h2
                          id={`event-overview-${block._key}`}
                          className="text-balance text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-ieee-navy"
                        >
                          {block.heading ?? "About this event"}
                        </h2>
                        {block.paragraphs.map((paragraph, index) => (
                          <p
                            key={index}
                            className="max-w-[60ch] text-base leading-[1.78] text-foreground/84"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}

                    {hasHighlights && (
                      <div className="border-t border-border pt-8">
                        <h3 className="font-heading text-lg font-extrabold text-ieee-navy">
                          {block.highlightsHeading ?? "Highlights"}
                        </h3>
                        <div className="mt-4 divide-y divide-border border-b border-border">
                          {highlights.map((pillar) => (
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

                  {attachRail && renderDetailsRail(false)}
                </div>
              ) : (
                attachRail && renderDetailsRail(true)
              )}
            </div>
          </section>
        );
      }

      case "galleryBlock":
        if (block.photos.length === 0) return null;
        return (
          <EventGallery
            key={block._key}
            id={sectionId}
            headingId={`event-gallery-heading-${block._key}`}
            photos={block.photos}
            eventTitle={event.title}
            heading={block.heading}
            subtitle={block.subtitle}
          />
        );

      case "agendaBlock":
        if (block.items.length === 0) return null;
        return (
          <div
            key={block._key}
            id={sectionId}
            className="scroll-mt-24 border-t border-border bg-[var(--paper)] py-14 desktop:scroll-mt-28 desktop:py-20"
          >
            <div className="mx-auto max-w-[1200px] px-5 desktop:px-8">
              <EventAgenda
                headingId={`event-agenda-heading-${block._key}`}
                items={block.items}
                accentColor={accentColor}
                heading={block.heading}
                subtitle={block.subtitle}
              />
            </div>
          </div>
        );

      case "sessionsBlock":
        if (!hasRenderableSessions || !availability) {
          return null;
        }
        return (
          <section
            key={block._key}
            id={sectionId}
            aria-labelledby={`event-sessions-heading-${block._key}`}
            className="scroll-mt-24 border-t border-border bg-white desktop:scroll-mt-28"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
              <div className="pb-8">
                <h2
                  id={`event-sessions-heading-${block._key}`}
                  className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
                >
                  {block.heading ?? "Sessions & Workshops"}
                </h2>
                <p className="mt-2 max-w-[56ch] text-base leading-[1.68] text-muted-foreground">
                  {availability.isBookingOpen
                    ? (block.openSubtitle ??
                      "Reserve individual workshop or clinic seats after completing event registration.")
                    : (block.closedSubtitle ??
                      "Session booking is currently closed.")}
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

      case "speakersBlock":
        if (block.speakers.length === 0) return null;
        return (
          <section
            key={block._key}
            id={sectionId}
            aria-labelledby={`event-speakers-heading-${block._key}`}
            className="scroll-mt-24 border-t border-border bg-white desktop:scroll-mt-28"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
              <h2
                id={`event-speakers-heading-${block._key}`}
                className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
              >
                {block.heading ?? "Featured speakers"}
              </h2>
              <ul className="mt-8 grid grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-2 desktop:grid-cols-3">
                {block.speakers.map((speaker) => (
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

      case "sponsorsBlock":
        if (block.sponsors.length === 0) return null;
        return (
          <SponsorsBand
            key={block._key}
            id={sectionId}
            headingId={`event-sponsors-heading-${block._key}`}
            heading={block.heading}
            subtitle={block.subtitle}
            sponsors={block.sponsors}
          />
        );

      case "faqBlock":
        if (block.items.length === 0) return null;
        return (
          <section
            key={block._key}
            id={sectionId}
            aria-labelledby={`event-faq-heading-${block._key}`}
            className="scroll-mt-24 border-t border-border bg-white desktop:scroll-mt-28"
          >
            <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
              <h2
                id={`event-faq-heading-${block._key}`}
                className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
              >
                {block.heading ?? "Frequently asked questions"}
              </h2>
              <dl className="mt-6 divide-y divide-border border-y border-border">
                {block.items.map((entry) => (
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

      case "ctaBlock":
        return (
          <CtaBanner
            key={block._key}
            id={sectionId}
            config={block.banner}
            headingId={`event-cta-${block._key}`}
          />
        );

      default:
        return null;
    }
  };

  return (
    <>
      <EventHeader
        eventTitle={event.title}
        embsLogo={showEmbsLogo ? settings.brandLogo : null}
        siteTitle={settings.siteTitle}
        extraLogos={extraLogos}
        navItems={navItems}
        accentColor={accentColor}
        registerUrl={registerUrl}
      />
      <main id="main-content" className="flex-1 bg-white">
        {/* Adaptive event hero: split uncropped 4:5 poster or full-bleed landscape photo */}
        <section
          id="top"
          data-slot="event-banner"
          data-layout={heroLayout}
          aria-labelledby="event-detail-heading"
          style={{ backgroundColor: heroScrims.backgroundColor }}
          className={cn(
            "relative flex flex-col justify-between overflow-hidden bg-ieee-navy",
            isPosterHero
              ? "min-h-[68svh] desktop:min-h-[76svh]"
              : "min-h-[70svh] desktop:min-h-[78svh]"
          )}
        >
        {event.branding.headerImageUrl && (
          <Image
            src={event.branding.headerImageUrl}
            alt={isPosterHero ? "" : (event.branding.headerImageAlt ?? event.title)}
            aria-hidden={isPosterHero ? true : undefined}
            fill
            preload
            sizes="100vw"
            style={
              event.branding.headerImagePosition
                ? { objectPosition: event.branding.headerImagePosition }
                : undefined
            }
            className={cn(
              "object-cover",
              isPosterHero && "scale-110 opacity-35 blur-2xl"
            )}
          />
        )}
        <div
          aria-hidden="true"
          style={{ backgroundImage: heroScrims.vertical }}
          className="absolute inset-0"
        />
        <div
          aria-hidden="true"
          style={{ backgroundImage: heroScrims.horizontal }}
          className="absolute inset-0"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-28 desktop:px-8 desktop:pt-32">
          {showBackLink && (
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/82 transition-colors duration-200 hover:text-white motion-reduce:transition-none"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to events</span>
            </Link>
          )}
        </div>

        {isPosterHero && event.branding.headerImageUrl ? (
          <div className="relative z-10 mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 px-5 pt-10 pb-14 desktop:grid-cols-12 desktop:gap-12 desktop:px-8 desktop:pb-20">
            <div className="desktop:col-span-7">
              <h1
                id="event-detail-heading"
                className="max-w-[16ch] text-balance text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[0.96] font-extrabold tracking-[-0.04em] text-white"
              >
                {event.title}
              </h1>
              <p className="mt-4 max-w-[54ch] text-base leading-[1.68] text-white/86 desktop:text-[1.06rem]">
                {event.tagline}
              </p>

              {canRegister && registerUrl && (
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href={registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <span>Register</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>

                  {availability &&
                    availability.remainingRegistrations !== null &&
                    availability.maxRegistrations !== null && (
                      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/84 tabular-nums">
                        <Users
                          className="size-4 text-brand-gold"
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

            <div className="desktop:col-span-5">
              <div
                data-slot="event-hero-poster"
                className="mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.45)] ring-1 ring-white/15 desktop:mr-0 desktop:ml-auto"
              >
                <Image
                  src={event.branding.headerImageUrl}
                  alt={event.branding.headerImageAlt ?? event.title}
                  width={event.branding.headerImageWidth ?? 819}
                  height={event.branding.headerImageHeight ?? 1024}
                  preload
                  sizes="(max-width: 960px) 90vw, 360px"
                  className="block h-auto w-full"
                />
              </div>
            </div>
          </div>
        ) : (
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

            {canRegister && registerUrl && (
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href={registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span>Register</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>

                {availability &&
                  availability.remainingRegistrations !== null &&
                  availability.maxRegistrations !== null && (
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/84 tabular-nums">
                      <Users
                        className="size-4 text-brand-gold"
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
        )}

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-10 h-1"
          style={{ backgroundColor: accentColor }}
        />
      </section>

      {/* If no overviewBlock is present in Sanity sections[], still render the details rail cleanly */}
      {!firstOverviewKey && showDetailsRail && (
        <section
          aria-label="Event details"
          className="border-b border-border bg-white"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-12 desktop:px-8">
            {renderDetailsRail(true)}
          </div>
        </section>
      )}

      {/* Sanity Page Builder sections[] rendered in configured order */}
      {event.sections.map((block) => renderSection(block))}
      </main>
    </>
  );
}
