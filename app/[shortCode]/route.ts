import { NextResponse, type NextRequest } from "next/server";
import { getRedirectTargetByShortCode } from "@/data/links";

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/[shortCode]">,
) {
  const { shortCode } = await ctx.params;

  const target = await getRedirectTargetByShortCode(shortCode);
  if (!target) {
    return new NextResponse("Link not found", { status: 404 });
  }

  let destination: URL;
  try {
    destination = new URL(target);
  } catch {
    return new NextResponse("Link not found", { status: 404 });
  }

  // Only ever redirect to web URLs (guards against javascript:/data: targets)
  if (destination.protocol !== "http:" && destination.protocol !== "https:") {
    return new NextResponse("Link not found", { status: 404 });
  }

  // 307 keeps the redirect temporary so browsers don't cache it and bypass
  // inactive/expired checks on later visits.
  return NextResponse.redirect(destination, 307);
}
