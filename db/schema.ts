import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const dataRecords = sqliteTable("data_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  country: text("country").notNull(),
  quantity: integer("quantity").notNull().default(0),
  source: text("source").notNull().default(""),
  recordDate: text("record_date").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  index("idx_data_records_country_category").on(table.country, table.category),
  index("idx_data_records_created_at").on(table.createdAt),
]);
