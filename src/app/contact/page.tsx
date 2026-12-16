import type { Metadata } from "next";
import { ArrowUpRight, Globe, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import {
  InstagramIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "@/components/icons/social-icons";
import { PageHero } from "@/components/layout/page-hero";
import { getContactPageData, type SocialChannel } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact IEEE EMBS Cairo University Student Branch Chapter for partnerships, speakers, sponsorships, and official social channels.",
};

function SocialIcon({ platform }: { platform: SocialChannel["platform"] }) {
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

export default async function ContactPage() {
  const data = await getContactPageData();

  return (
    <main id="main-content" className="flex-1 bg-white">
      <PageHero
        title={data.title}
        subtitle={data.subtitle}
        banner={data.banner}
        headingId="contact-hero-heading"
      />

      <section
        aria-label="Contact form and chapter details"
        className="border-t border-border bg-[var(--paper)]"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 px-5 py-14 desktop:grid-cols-12 desktop:gap-14 desktop:px-8 desktop:py-20">
          <div className="desktop:col-span-7">
            <ContactForm
              topics={data.inquiryTopics}
              fallbackEmail={data.primaryEmail}
            />
          </div>

          <aside className="flex flex-col justify-between gap-10 desktop:col-span-5">
            <div className="space-y-6">
              <div>
                <h2 className="font-heading text-xl font-bold text-ieee-navy">
                  Direct contact
                </h2>
                <p className="mt-2 text-base leading-[1.7] text-muted-foreground">
                  One point of contact for CUBES sponsorships, clinical talks,
                  hospital visits, and chapter questions.
                </p>
              </div>

              <div className="divide-y divide-border border-y border-border">
                <div className="flex items-start gap-3 py-4">
                  <Mail
                    className="mt-1 size-5 shrink-0 text-embs-purple"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">
                      Email
                    </p>
                    <a
                      href={`mailto:${data.primaryEmail}`}
                      className="mt-0.5 inline-block font-heading text-base font-bold text-ieee-navy underline-offset-4 transition-colors duration-200 hover:text-embs-purple hover:underline motion-reduce:transition-none"
                    >
                      {data.primaryEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-4">
                  <MapPin
                    className="mt-1 size-5 shrink-0 text-embs-teal-deep"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">
                      Campus
                    </p>
                    <p className="mt-0.5 font-heading text-base font-bold text-ieee-navy">
                      {data.campusLocation}
                    </p>
                    <p className="mt-1 text-sm leading-[1.6] text-muted-foreground">
                      {data.campusDetail}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-heading text-xl font-bold text-ieee-navy">
                Follow the chapter
              </h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {data.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 py-3 text-sm transition-colors duration-200 hover:text-embs-purple motion-reduce:transition-none"
                    >
                      <span className="inline-flex items-center gap-2.5 font-semibold text-ieee-navy group-hover:text-embs-purple">
                        <SocialIcon platform={social.platform} />
                        <span>{social.platform}</span>
                        <span className="font-normal text-muted-foreground">
                          {social.handle}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-embs-purple motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
