import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

function getSafeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export async function GET(request: Request) {
  const mode = await draftMode();
  mode.disable();

  const url = new URL(request.url);
  const redirectPath = getSafeRedirectPath(url.searchParams.get("redirect"));
  return NextResponse.redirect(new URL(redirectPath, url.origin));
}
