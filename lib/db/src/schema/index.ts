import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const haikusTable = pgTable("haikus", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 120 }).notNull(),
  authorName: varchar("author_name", { length: 80 }),
  lineOne: text("line_one").notNull(),
  lineTwo: text("line_two").notNull(),
  lineThree: text("line_three").notNull(),
  ownerTokenHash: varchar("owner_token_hash", { length: 64 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertHaikuSchema = createInsertSchema(haikusTable).omit({
  id: true,
  createdAt: true,
});

export type InsertHaiku = typeof haikusTable.$inferInsert;
export type Haiku = typeof haikusTable.$inferSelect;