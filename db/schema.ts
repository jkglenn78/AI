import { defineRelations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // Clerk user ID of the link owner
    userId: text().notNull(),
    shortCode: varchar({ length: 32 }).notNull().unique(),
    originalUrl: text().notNull(),
    title: varchar({ length: 255 }),
    isActive: boolean().notNull().default(true),
    expiresAt: timestamp({ withTimezone: true }),
    // Denormalized total, incremented whenever a click is recorded
    clickCount: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("links_user_id_idx").on(table.userId)],
);

export const clicksTable = pgTable(
  "clicks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    linkId: integer()
      .notNull()
      .references(() => linksTable.id, { onDelete: "cascade" }),
    clickedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    referrer: text(),
    userAgent: text(),
    // ISO 3166-1 alpha-2 country code
    country: varchar({ length: 2 }),
  },
  (table) => [
    index("clicks_link_id_clicked_at_idx").on(table.linkId, table.clickedAt),
  ],
);

export const relations = defineRelations(
  { linksTable, clicksTable },
  (r) => ({
    linksTable: {
      clicks: r.many.clicksTable(),
    },
    clicksTable: {
      link: r.one.linksTable({
        from: r.clicksTable.linkId,
        to: r.linksTable.id,
      }),
    },
  }),
);

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
export type Click = typeof clicksTable.$inferSelect;
export type NewClick = typeof clicksTable.$inferInsert;
