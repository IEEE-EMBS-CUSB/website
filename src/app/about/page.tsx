import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, UserRound } from "lucide-react";
import {
  LinkedInIcon,
  SocialPlatformIcon,
} from "@/components/icons/social-icons";
import { PageHero } from "@/components/layout/page-hero";
import { getAboutPageData, type BoardMember } from "@/lib/about";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "About IEEE EMBS Cairo University Student Branch Chapter: our mission, vision, history, and executive board.",
};

const BOARD_ROLE_COLORS: Record<BoardMember["accent"], string> = {
  gold: "text-[#ffd24d]",
  teal: "text-[#5eead4]",
  lilac: "text-[#e9b8ff]",
  sky: "text-[#7dd3fc]",
  emerald: "text-[#6ee7b7]",
  rose: "text-[#fda4af]",
};

const PORTRAIT_BACKDROPS: Record<BoardMember["accent"], string> = {
  gold: "bg-[radial-gradient(circle_at_50%_28%,rgba(255,198,39,0.28)_0%,rgba(22,36,54,0.94)_74%)]",
  teal: "bg-[radial-gradient(circle_at_50%_28%,rgba(0,156,166,0.34)_0%,rgba(16,38,48,0.95)_74%)]",
  lilac:
    "bg-[radial-gradient(circle_at_50%_28%,rgba(142,46,156,0.38)_0%,rgba(34,18,46,0.95)_74%)]",
  sky: "bg-[radial-gradient(circle_at_50%_28%,rgba(0,98,155,0.38)_0%,rgba(14,31,56,0.95)_74%)]",
  emerald:
    "bg-[radial-gradient(circle_at_50%_28%,rgba(16,185,129,0.34)_0%,rgba(14,38,34,0.95)_74%)]",
  rose: "bg-[radial-gradient(circle_at_50%_28%,rgba(244,63,94,0.32)_0%,rgba(44,18,32,0.95)_74%)]",
};

function BoardMemberCard({
  member,
  horizontal = false,
}: {
  member: BoardMember;
  horizontal?: boolean;
}) {
  return (
    <li
      className={cn(
        "flex",
        horizontal
          ? "flex-col gap-5 sm:flex-row sm:items-center sm:gap-7"
          : "flex-col"
      )}
    >
      <div
        data-slot="board-portrait"
        className={cn(
          "relative aspect-square shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10",
          horizontal ? "w-full sm:w-[210px]" : "w-full",
          !member.photo && PORTRAIT_BACKDROPS[member.accent]
        )}
      >
        {member.photo ? (
          <Image
            src={member.photo.src}
            alt={member.photo.alt}
            fill
            sizes={
              horizontal
                ? "(max-width: 640px) 100vw, 210px"
                : "(max-width: 640px) 100vw, (max-width: 960px) 48vw, 24vw"
            }
            style={
              member.photo.objectPosition
                ? { objectPosition: member.photo.objectPosition }
                : undefined
            }
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 text-white/70">
            <UserRound
              className="size-16 text-white/45"
              strokeWidth={1.35}
              aria-hidden="true"
            />
            <span className="font-heading text-sm font-semibold tracking-wider text-white/55">
              {member.initials}
            </span>
          </div>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col", !horizontal && "mt-4")}>
        <h3
          className={cn(
            "font-heading font-bold text-white",
            horizontal ? "text-xl" : "text-base"
          )}
        >
          {member.name}
        </h3>
        <p
          className={cn(
            "mt-0.5 text-sm font-semibold",
            BOARD_ROLE_COLORS[member.accent]
          )}
        >
          {member.role}
        </p>
        {member.bio && (
          <p className="mt-2.5 flex-1 text-sm leading-[1.65] text-white/70">
            {member.bio}
          </p>
        )}

        {member.socials && (
          <div className="mt-auto flex items-center gap-3 pt-4 text-white/55">
            {member.socials.linkedin && (
              <a
                href={member.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on LinkedIn`}
                className="transition-colors duration-200 hover:text-white motion-reduce:transition-none"
              >
                <LinkedInIcon className="size-4" />
              </a>
            )}
            {member.socials.email && (
              <a
                href={`mailto:${member.socials.email}`}
                aria-label={`Email ${member.name}`}
                className="transition-colors duration-200 hover:text-white motion-reduce:transition-none"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default async function AboutPage() {
  const data = await getAboutPageData();
  const followChannels = data.followSection.socials;

  return (
    <main id="main-content" className="flex-1 bg-white">
      <PageHero
        title={data.title}
        subtitle={data.subtitle}
        banner={data.banner}
        headingId="about-hero-heading"
      />

      <section
        aria-labelledby="about-story-heading"
        className="border-b border-border bg-[var(--paper)]"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 py-16 desktop:grid-cols-12 desktop:gap-14 desktop:px-8 desktop:py-24">
          <div className="flex flex-col justify-between gap-10 desktop:col-span-5">
            <h2
              id="about-story-heading"
              className="text-balance text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
            >
              {data.story.pullHeading}
            </h2>

            <div className="border-t border-border pt-6">
              <p className="text-sm font-semibold text-muted-foreground">
                {data.story.affiliationLabel}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-7">
                {data.roots.map((root) => (
                  <Image
                    key={root.id}
                    src={root.logoSrc}
                    alt={root.name}
                    width={root.width}
                    height={root.height}
                    className="h-12 w-auto object-contain opacity-90"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5 desktop:col-span-7">
            {data.story.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="max-w-[60ch] text-base leading-[1.78] text-foreground/84"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Mission and Vision" className="bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 px-5 py-16 desktop:grid-cols-2 desktop:gap-16 desktop:px-8 desktop:py-24">
          <div className="border-t-2 border-embs-purple pt-7">
            <h2 className="text-[clamp(1.7rem,2.8vw,2.25rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-ieee-navy">
              {data.mission.heading}
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-[1.76] text-foreground/84">
              {data.mission.body}
            </p>
          </div>

          <div className="border-t-2 border-embs-teal-deep pt-7">
            <h2 className="text-[clamp(1.7rem,2.8vw,2.25rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-ieee-navy">
              {data.vision.heading}
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-[1.76] text-foreground/84">
              {data.vision.body}
            </p>
          </div>
        </div>
      </section>

      {data.boardSection.enabled && data.boardSection.members.length > 0 && (
        <section
          aria-labelledby="about-board-heading"
          className="bg-[#0f1c2e] text-white"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-16 desktop:px-8 desktop:py-24">
            <div className="flex flex-col justify-between gap-5 pb-12 desktop:flex-row desktop:items-end">
              <div>
                <h2
                  id="about-board-heading"
                  className="text-balance text-[clamp(1.85rem,3.4vw,2.7rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-white"
                >
                  {data.boardSection.heading}
                </h2>
                <p className="mt-3 max-w-[58ch] text-base leading-[1.7] text-white/74">
                  {data.boardSection.subtitle}
                </p>
              </div>

              {data.boardSection.cta && (
                <Link
                  href={data.boardSection.cta.href}
                  className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-lg bg-brand-gold px-5 text-sm font-bold text-ieee-navy transition-colors duration-200 hover:bg-[#ffd24d] motion-reduce:transition-none desktop:self-auto"
                >
                  <span>{data.boardSection.cta.label}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            {data.boardSection.advisors &&
              data.boardSection.advisors.length > 0 && (
                <div
                  data-slot="board-advisors"
                  className="mb-12 border-b border-white/10 pb-12"
                >
                  <h3 className="mb-6 font-mono text-xs font-semibold tracking-[0.14em] text-[#6ee7b7] uppercase">
                    {data.boardSection.advisorHeading ?? "Chapter Advisor"}
                  </h3>
                  {data.boardSection.advisors.length === 1 ? (
                    <ul className="max-w-[580px]">
                      <BoardMemberCard
                        member={data.boardSection.advisors[0]}
                        horizontal
                      />
                    </ul>
                  ) : (
                    <ul className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 desktop:grid-cols-4">
                      {data.boardSection.advisors.map((advisor) => (
                        <BoardMemberCard key={advisor.id} member={advisor} />
                      ))}
                    </ul>
                  )}
                </div>
              )}

            <ul className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 desktop:grid-cols-4">
              {data.boardSection.members.map((member) => (
                <BoardMemberCard key={member.id} member={member} />
              ))}
            </ul>

            {data.boardSection.honoraryMembers &&
              data.boardSection.honoraryMembers.length > 0 && (
                <div
                  data-slot="board-honorary"
                  className="mt-14 border-t border-white/10 pt-12"
                >
                  <h3 className="mb-6 font-mono text-xs font-semibold tracking-[0.14em] text-[#fda4af] uppercase">
                    {data.boardSection.honoraryHeading ?? "Honorary Board"}
                  </h3>
                  <ul className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 desktop:grid-cols-4">
                    {data.boardSection.honoraryMembers.map((member) => (
                      <BoardMemberCard key={member.id} member={member} />
                    ))}
                  </ul>
                </div>
              )}
          </div>
        </section>
      )}

      {data.followSection.enabled && followChannels.length > 0 && (
        <section
          aria-labelledby="about-follow-heading"
          className="border-t border-border bg-white"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-16 desktop:px-8 desktop:py-24">
            <div className="max-w-[58ch]">
              <h2
                id="about-follow-heading"
                className="text-balance text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
              >
                {data.followSection.heading}
              </h2>
              <p className="mt-3 text-base leading-[1.72] text-muted-foreground">
                {data.followSection.subtitle}
              </p>
            </div>

            <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 desktop:grid-cols-4">
              {followChannels.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col justify-between gap-6 rounded-xl border border-border bg-[var(--paper)]/65 p-5 transition-colors duration-200 hover:border-embs-purple/40 hover:bg-white motion-reduce:transition-none"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-white">
                        <SocialPlatformIcon
                          platform={social.platform}
                          className="size-5"
                        />
                      </span>
                      <ArrowUpRight
                        className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-embs-purple motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <span className="block font-heading text-base font-bold text-ieee-navy transition-colors duration-200 group-hover:text-embs-purple motion-reduce:transition-none">
                        {social.platform}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                        {social.handle}
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
