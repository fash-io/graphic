import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const submissions = pgTable("submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: text("reference").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  social: text("social"),
  title: text("title").notNull(),
  colour: text("colour").notNull(),
  description: text("description"),
  fileName: text("file_name").notNull(),
  filePathname: text("file_pathname").notNull().unique(),
  fileSize: integer("file_size").notNull(),
  fileType: text("file_type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull().defaultNow(),
});
