import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PORTAL_URL, STUB_ROUTES } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string[] }> {
  return Object.keys(STUB_ROUTES).map((route) => ({
    slug: route.slice(1).split("/"),
  }));
}

interface StubPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({
  params,
}: StubPageProps): Promise<Metadata> {
  const { slug } = await params;
  const route = "/" + slug.join("/");
  const meta = STUB_ROUTES[route];
  if (!meta) return {};

  return {
    title: meta.title,
    description: meta.description,
  };
}

export default async function StubPage({ params }: StubPageProps) {
  const { slug } = await params;
  const route = "/" + slug.join("/");
  const meta = STUB_ROUTES[route];

  if (!meta) {
    notFound();
  }

  return (
    <main
      id="main-content"
      className="flex flex-1 items-center justify-center px-5 pt-28 pb-20 desktop:px-9 desktop:pt-36"
    >
      <section className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-xs desktop:p-10">
        <span className="inline-flex items-center rounded-full bg-embs-purple-tint px-3 py-1 font-mono text-xs font-semibold tracking-wider text-embs-purple-deep uppercase">
          {meta.eyebrow}
        </span>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ieee-navy desktop:text-4xl">
          {meta.title}
        </h1>

        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {meta.description}
        </p>

        <p className="mt-4 rounded-lg border border-border bg-muted/60 px-4 py-3 font-mono text-xs text-muted-foreground">
          Route <span className="font-semibold text-ieee-navy">{route}</span> is
          reserved for the upcoming site release.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white transition-colors hover:bg-embs-purple-deep"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>

          <a
            href={PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-5 text-sm font-semibold text-ieee-navy transition-colors hover:border-embs-purple hover:text-embs-purple"
          >
            <span>Open Member Portal</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </main>
  );
}
