import Image from "next/image";
import Link from "next/link";
import { FOOTER_CHAPTER_LINKS, FOOTER_IEEE_LINKS } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative z-[2] border-t border-white/12 bg-[rgba(0,40,85,0.92)] px-7 pt-16 pb-[calc(4rem+env(safe-area-inset-bottom))] text-[rgba(235,243,248,0.86)]">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 desktop:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="mb-4 inline-block rounded-[10px] bg-white px-4 py-2.5">
            <Image
              src="/ieee-embs-logo.png"
              alt="IEEE Cairo University EMBS"
              width={92}
              height={36}
              className="block h-9 w-auto"
            />
          </div>
          <p className="max-w-[38ch] text-[0.92rem] leading-[1.65]">
            IEEE Engineering in Medicine and Biology Society, Cairo University
            Student Branch Chapter. Faculty of Engineering, Giza, Egypt.
          </p>
        </div>

        <div>
          <h3 className="mb-3.5 text-[0.96rem] font-bold text-white">
            Chapter
          </h3>
          <ul className="flex list-none flex-col gap-[9px] text-[0.9rem]">
            {FOOTER_CHAPTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[rgba(235,243,248,0.8)] underline-offset-4 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3.5 text-[0.96rem] font-bold text-white">
            IEEE &amp; Portal
          </h3>
          <ul className="flex list-none flex-col gap-[9px] text-[0.9rem]">
            {FOOTER_IEEE_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(235,243,248,0.8)] underline-offset-4 transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-11 flex max-w-[1320px] flex-wrap justify-between gap-3 border-t border-white/12 pt-[22px] text-[0.82rem] text-[rgba(235,243,248,0.72)]">
        <span>IEEE EMBS Cairo University Student Branch Chapter</span>
        <span>embs.ieeecusb.org · portal.embs.ieeecusb.org</span>
      </div>
    </footer>
  );
}
