import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import {
  InstagramIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "@/components/icons/social-icons";
import { getSiteSettings } from "@/lib/cms/site-settings";
import type { SocialChannel } from "@/lib/cms/types";

export const metadata: Metadata = {
  title: "Join the Chapter",
  description:
    "Recruitment status and application links for IEEE EMBS Cairo University Student Branch Chapter.",
};

function SocialGlyph({ platform }: { platform: SocialChannel["platform"] }) {
  switch (platform) {
    case "LinkedIn":
      return <LinkedInIcon className="size-4 text-ieee-blue" />;
    case "Instagram":
      return <InstagramIcon className="size-4 text-embs-purple" />;
    case "YouTube":
      return <YouTubeIcon className="size-4 text-embs-purple" />;
    default:
      return <Globe className="size-4 text-embs-teal-deep" aria-hidden="true" />;
  }
}

export default async function JoinPage() {
  const settings = await getSiteSettings();
  const { recruitment } = settings;

  if (recruitment.isOpen && recruitment.activeFormUrl) {
    redirect(recruitment.activeFormUrl);
  }

  const followChannels = settings.socials.filter(
    (channel) => channel.showOnAbout ?? channel.platform !== "Member Portal"
  );

  return (
    <main id="main-content" className="flex-1 bg-white">
      <section className="mx-auto max-w-[1200px] px-5 pt-32 pb-20 desktop:px-8 desktop:pt-40 desktop:pb-28">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ieee-blue underline-offset-4 transition-colors duration-200 hover:text-ieee-navy hover:underline motion-reduce:transition-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <div className="mt-8 max-w-[62ch]">
          <h1 className="text-balance text-[clamp(2.2rem,4.4vw,3.5rem)] leading-[1.06] font-extrabold tracking-[-0.03em] text-ieee-navy">
            {recruitment.closedHeading}
          </h1>
          <p className="mt-5 text-base leading-[1.76] text-muted-foreground desktop:text-[1.06rem]">
            {recruitment.closedMessage}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={recruitment.secondaryHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-embs-purple-deep motion-reduce:transition-none"
            >
              <span>{recruitment.secondaryLabel}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <a
              href={settings.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-5 text-sm font-semibold text-ieee-navy transition-colors duration-200 hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none"
            >
              <span>Open Member Portal</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {followChannels.length > 0 && (
          <div className="mt-16 border-t border-border pt-10">
            <h2 className="font-heading text-lg font-bold text-ieee-navy">
              Follow for the next recruitment window
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 desktop:grid-cols-4">
              {followChannels.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-[var(--paper)]/65 px-4 py-3.5 transition-colors duration-200 hover:border-embs-purple/40 hover:bg-white motion-reduce:transition-none"
                  >
                    <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ieee-navy group-hover:text-embs-purple">
                      <SocialGlyph platform={social.platform} />
                      <span>{social.platform}</span>
                    </span>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-embs-purple motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </main>
  );
}
