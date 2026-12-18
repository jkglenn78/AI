import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function getLinksByUserId(userId: string) {
  return db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}

export async function getLinkByShortCode(shortCode: string) {
  const [link] = await db
    .select()
    .from(linksTable)
    .where(eq(linksTable.shortCode, shortCode))
    .limit(1);
  return link ?? null;
}

export async function insertLink(values: typeof linksTable.$inferInsert) {
  const [link] = await db.insert(linksTable).values(values).returning();
  return link;
}

export async function updateLinkForUser(
  userId: string,
  id: number,
  values: Pick<
    typeof linksTable.$inferInsert,
    "shortCode" | "originalUrl" | "title" | "isActive"
  >,
) {
  const [link] = await db
    .update(linksTable)
    .set(values)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning();
  return link ?? null;
}

export async function deleteLinkForUser(userId: string, id: number) {
  const [link] = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });
  return link ?? null;
}
