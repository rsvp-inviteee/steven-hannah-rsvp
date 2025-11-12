import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const guests = pgTable("guests", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  allowedPlusGuests: integer("allowed_plus_guests").notNull().default(0),
  attendance: text("attendance"),
  personalMessage: text("personal_message"),
  submittedAt: timestamp("submitted_at"),
});

export const plusGuests = pgTable("plus_guests", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id").notNull().references(() => guests.id),
  name: text("name").notNull(),
  relation: text("relation").notNull(),
});

export const guestbookMessages = pgTable("guestbook_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  relationship: text("relationship").notNull(),
  message: text("message").notNull(),
  isApproved: boolean("is_approved").notNull().default(false),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  approvedAt: timestamp("approved_at"),
});

export const insertGuestSchema = createInsertSchema(guests).omit({
  id: true,
  submittedAt: true,
});

export const insertPlusGuestSchema = createInsertSchema(plusGuests).omit({
  id: true,
});

export const insertGuestbookMessageSchema = createInsertSchema(guestbookMessages).omit({
  id: true,
  isApproved: true,
  submittedAt: true,
  approvedAt: true,
});

export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type Guest = typeof guests.$inferSelect;
export type InsertPlusGuest = z.infer<typeof insertPlusGuestSchema>;
export type PlusGuest = typeof plusGuests.$inferSelect;
export type InsertGuestbookMessage = z.infer<typeof insertGuestbookMessageSchema>;
export type GuestbookMessage = typeof guestbookMessages.$inferSelect;
