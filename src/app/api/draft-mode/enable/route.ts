import { NextResponse } from "next/server";
import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { getSanityClient } from "@/lib/sanity/client";

export async function GET(request: Request) {
  const token = process.env.SANITY_API_READ_TOKEN?.trim();
  const baseClient = getSanityClient();

  if (!token || !baseClient) {
    return NextResponse.json(
      {
        error:
          "Draft preview is not configured (missing SANITY_API_READ_TOKEN).",
      },
      { status: 503 }
    );
  }

  const { GET: enableDraftMode } = defineEnableDraftMode({
    client: baseClient.withConfig({ token, useCdn: false }),
  });

  return enableDraftMode(request);
}
