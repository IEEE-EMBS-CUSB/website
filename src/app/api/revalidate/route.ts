import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { getRevalidationTagsForDocument } from "@/lib/sanity/queries";

interface RevalidateWebhookPayload {
  _id?: string;
  _type?: string;
  slug?: string | { current?: string } | null;
}

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_REVALIDATE_SECRET is not configured." },
      { status: 503 }
    );
  }

  let parsed: Awaited<ReturnType<typeof parseBody<RevalidateWebhookPayload>>>;
  try {
    parsed = await parseBody<RevalidateWebhookPayload>(req, secret, true);
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook payload." },
      { status: 400 }
    );
  }

  if (!parsed.isValidSignature) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  const documentType = parsed.body?._type;
  if (!documentType) {
    return NextResponse.json(
      { error: "Missing _type in webhook payload." },
      { status: 400 }
    );
  }

  const rawSlug = parsed.body?.slug;
  const slug =
    typeof rawSlug === "string"
      ? rawSlug
      : typeof rawSlug?.current === "string"
        ? rawSlug.current
        : null;

  const tags = getRevalidationTagsForDocument(documentType, slug);
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  if (documentType === "siteSettings" || documentType === "homePage") {
    revalidatePath("/", "layout");
  }

  return NextResponse.json({
    revalidated: true,
    documentType,
    tags,
    now: Date.now(),
  });
}
