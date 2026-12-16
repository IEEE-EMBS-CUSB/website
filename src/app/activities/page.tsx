import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { getActivitiesPageData } from "@/lib/activities";

export const metadata: Metadata = {
  title: "Activities",
  description:
    "Committee workshops, speaker sessions, hackathons, projects, reading circles, and hospital visits at IEEE EMBS Cairo University.",
};

export default async function ActivitiesPage() {
  const data = await getActivitiesPageData();

  return (
    <main id="main-content" className="flex-1 bg-white">
      <PageHero
        title={data.title}
        subtitle={data.subtitle}
        banner={data.banner}
        headingId="activities-hero-heading"
      />

      <section
        aria-label="Chapter activities"
        className="border-t border-border bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-5 py-6 desktop:px-8 desktop:py-10">
          <div className="divide-y divide-border">
            {data.activities.map((activity, index) => (
              <article
                key={activity.id}
                className="grid grid-cols-1 gap-7 py-10 desktop:grid-cols-12 desktop:items-center desktop:gap-12 desktop:py-14"
              >
                <figure className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[var(--photo-placeholder)] ring-1 ring-inset ring-ieee-navy/8 desktop:col-span-5">
                  <Image
                    src={activity.image.src}
                    alt={activity.image.alt}
                    fill
                    preload={index === 0}
                    sizes="(max-width: 960px) 100vw, 40vw"
                    style={
                      activity.image.objectPosition
                        ? { objectPosition: activity.image.objectPosition }
                        : undefined
                    }
                    className="object-cover"
                  />
                </figure>

                <div className="desktop:col-span-7">
                  <h3 className="text-balance text-[clamp(1.45rem,2.4vw,1.9rem)] leading-[1.18] font-bold tracking-[-0.025em] text-ieee-navy">
                    {activity.title}
                  </h3>
                  <p className="mt-3 max-w-[60ch] text-base leading-[1.74] text-foreground/84">
                    {activity.summary}
                  </p>

                  {activity.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2 border-t border-border/80 pt-4">
                      {activity.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-base leading-[1.62] text-muted-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2.5 size-1.5 shrink-0 rounded-full bg-embs-teal-deep"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="activities-cta-heading"
        className="border-t border-border bg-[var(--paper)]"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 py-14 desktop:flex-row desktop:items-center desktop:px-8 desktop:py-16">
          <div>
            <h2
              id="activities-cta-heading"
              className="text-xl font-extrabold tracking-[-0.02em] text-ieee-navy desktop:text-[1.65rem]"
            >
              Interested in joining our activities?
            </h2>
            <p className="mt-2 max-w-[56ch] text-base leading-[1.68] text-muted-foreground">
              Explore our twelve committees to find the workshops and project
              tracks that match your goals.
            </p>
          </div>
          <Link
            href="/committees"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-embs-purple-deep motion-reduce:transition-none"
          >
            <span>Explore committees</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
