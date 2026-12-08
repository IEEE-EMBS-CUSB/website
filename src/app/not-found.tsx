import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex flex-1 items-center justify-center px-5 pt-28 pb-20 desktop:px-9 desktop:pt-36"
    >
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 text-center shadow-xs desktop:p-10">
        <p className="font-mono text-sm font-semibold text-embs-purple">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-ieee-navy">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page you requested does not exist on the IEEE EMBS Cairo
          University website.
        </p>
        <div className="mt-7 flex justify-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white transition-colors hover:bg-embs-purple-deep"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
