import "server-only";

import { and, eq, gt, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

/**
 * Returns the original URL for a short code, or null when the link does not
 * exist, is inactive, or has expired.
 */
export async function getRedirectTargetByShortCode(
  shortCode: string,
): Promise<string | null> {
  const [link] = await db
    .select({ originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(
      and(
        eq(linksTable.shortCode, shortCode),
        eq(linksTable.isActive, true),
        or(isNull(linksTable.expiresAt), gt(linksTable.expiresAt, new Date())),
      ),
    )
    .limit(1);
  return link?.originalUrl ?? null;
}
