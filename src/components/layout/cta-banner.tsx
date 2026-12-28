import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CtaBannerConfig, CtaLink } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

interface CtaBannerProps {
  id?: string;
  config: CtaBannerConfig;
  headingId?: string;
}

function ActionButton({
  action,
  variant,
}: {
  action: CtaLink;
  variant: "primary" | "secondary";
}) {
  const className =
    variant === "primary"
      ? "inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-embs-purple-deep motion-reduce:transition-none"
      : "inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-border bg-white px-5 text-sm font-semibold text-ieee-navy transition-colors duration-200 hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none";

  const icon = action.external ? (
    <ArrowUpRight className="size-4" aria-hidden="true" />
  ) : (
    <ArrowRight className="size-4" aria-hidden="true" />
  );

  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        <span>{action.label}</span>
        {icon}
      </a>
    );
  }

  return (
    <Link href={action.href} className={className}>
      <span>{action.label}</span>
      {icon}
    </Link>
  );
}

export function CtaBanner({
  id,
  config,
  headingId = "cta-banner-heading",
}: CtaBannerProps) {
  if (!config.enabled) return null;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "scroll-mt-24 border-t border-border desktop:scroll-mt-28",
        config.surface === "white" ? "bg-white" : "bg-[var(--paper)]"
      )}
    >
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 py-14 desktop:flex-row desktop:items-center desktop:px-8 desktop:py-16">
        <div className="space-y-4">
          {config.logo && (
            <Image
              src={config.logo.src}
              alt={config.logo.alt}
              width={config.logo.width ?? 160}
              height={config.logo.height ?? 56}
              className="h-9 w-auto object-contain"
            />
          )}
          <div>
            <h2
              id={headingId}
              className="text-[clamp(1.45rem,2.4vw,1.9rem)] leading-[1.18] font-extrabold tracking-[-0.025em] text-ieee-navy"
            >
              {config.heading}
            </h2>
            <p className="mt-2 max-w-[56ch] text-base leading-[1.68] text-muted-foreground">
              {config.body}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ActionButton action={config.primaryAction} variant="primary" />
          {config.secondaryAction && (
            <ActionButton action={config.secondaryAction} variant="secondary" />
          )}
        </div>
      </div>
    </section>
  );
}
