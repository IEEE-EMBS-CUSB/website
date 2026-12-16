import Image from "next/image";
import Link from "next/link";
import { getSiteSettingsSync } from "@/lib/cms/site-settings-defaults";
import type { SiteSettings } from "@/lib/cms/types";

interface SiteFooterProps {
  settings?: SiteSettings;
}

export function SiteFooter({ settings = getSiteSettingsSync() }: SiteFooterProps) {
  return (
    <footer className="relative z-[2] border-t border-white/12 bg-[rgba(0,40,85,0.92)] px-7 pt-16 pb-[calc(4rem+env(safe-area-inset-bottom))] text-[rgba(235,243,248,0.86)]">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 desktop:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image
            src={settings.brandLogo.src}
            alt={settings.brandLogo.alt}
            width={settings.brandLogo.width ?? 102}
            height={settings.brandLogo.height ?? 40}
            className="mb-5 block h-10 w-auto brightness-0 invert"
          />
          <p className="max-w-[38ch] text-[0.92rem] leading-[1.65]">
            {settings.footerDescription}
          </p>
        </div>

        <div>
          <h3 className="mb-3.5 text-[0.96rem] font-bold text-white">
            {settings.footerChapterHeading}
          </h3>
          <ul className="flex list-none flex-col gap-[9px] text-[0.9rem]">
            {settings.footerChapterLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[rgba(235,243,248,0.8)] underline-offset-4 transition-colors duration-200 hover:text-white motion-reduce:transition-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3.5 text-[0.96rem] font-bold text-white">
            {settings.footerExternalHeading}
          </h3>
          <ul className="flex list-none flex-col gap-[9px] text-[0.9rem]">
            {settings.footerExternalLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(235,243,248,0.8)] underline-offset-4 transition-colors duration-200 hover:text-white motion-reduce:transition-none"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-11 flex max-w-[1320px] flex-wrap justify-between gap-3 border-t border-white/12 pt-[22px] text-[0.82rem] text-[rgba(235,243,248,0.72)]">
        <span>{settings.footerLegalLeft}</span>
        <span>{settings.footerLegalRight}</span>
      </div>
    </footer>
  );
}
