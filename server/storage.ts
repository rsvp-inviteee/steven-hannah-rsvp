import { 
  guests, 
  plusGuests, 
  guestbookMessages,
  type Guest, 
  type InsertGuest, 
  type PlusGuest, 
  type InsertPlusGuest,
  type GuestbookMessage,
  type InsertGuestbookMessage
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, count } from "drizzle-orm";

export interface IStorage {
  // Guest management
  getGuest(id: number): Promise<Guest | undefined>;
  getGuestByName(firstName: string, lastName: string): Promise<Guest | undefined>;
  createGuest(guest: InsertGuest): Promise<Guest>;
  updateGuest(id: number, guest: Partial<InsertGuest>): Promise<Guest | undefined>;
  deleteGuest(id: number): Promise<boolean>;
  deleteAllGuests(): Promise<boolean>;
  getAllGuests(): Promise<Guest[]>;
  getGuestStats(): Promise<{
    totalGuests: number;
    pendingRSVPs: number;
    confirmed: number;
    declined: number;
    totalPlusGuests: number;
    totalRSVPs: number;
  }>;

  // Plus guest management
  getPlusGuestsByGuestId(guestId: number): Promise<PlusGuest[]>;
  getAllPlusGuests(): Promise<PlusGuest[]>;
  createPlusGuest(plusGuest: InsertPlusGuest): Promise<PlusGuest>;
  deletePlusGuestsByGuestId(guestId: number): Promise<boolean>;

  // Guestbook management
  getApprovedGuestbookMessages(): Promise<GuestbookMessage[]>;
  getAllGuestbookMessages(): Promise<GuestbookMessage[]>;
  createGuestbookMessage(message: InsertGuestbookMessage): Promise<GuestbookMessage>;
  approveGuestbookMessage(id: number): Promise<GuestbookMessage | undefined>;
  deleteGuestbookMessage(id: number): Promise<boolean>;
  getGuestbookStats(): Promise<{
    totalMessages: number;
    pendingApproval: number;
    approved: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Guest management
  async getGuest(id: number): Promise<Guest | undefined> {
    const [guest] = await db.select().from(guests).where(eq(guests.id, id));
    return guest || undefined;
  }

  async getGuestByName(firstName: string, lastName: string): Promise<Guest | undefined> {
    const [guest] = await db.select().from(guests).where(
      and(
        sql`LOWER(TRIM(${guests.firstName})) = LOWER(TRIM(${firstName}))`,
        sql`LOWER(TRIM(${guests.lastName})) = LOWER(TRIM(${lastName}))`
      )
    );
    return guest || undefined;
  }

  async createGuest(guest: InsertGuest): Promise<Guest> {
    const [newGuest] = await db.insert(guests).values(guest).returning();
    return newGuest;
  }

  async updateGuest(id: number, guest: Partial<InsertGuest>): Promise<Guest | undefined> {
    const [updatedGuest] = await db
      .update(guests)
      .set(guest)
      .where(eq(guests.id, id))
      .returning();
    return updatedGuest || undefined;
  }

  async deleteGuest(id: number): Promise<boolean> {
    // Delete plus guests
    await this.deletePlusGuestsByGuestId(id);
    
    // Then delete the main guest
    const result = await db.delete(guests).where(eq(guests.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteAllGuests(): Promise<boolean> {
    // Delete all plus guests
    await db.delete(plusGuests);
    
    // Then delete all main guests
    const result = await db.delete(guests);
    return (result.rowCount ?? 0) >= 0; // Return true even if no guests were deleted
  }

  async getAllGuests(): Promise<Guest[]> {
    return await db.select().from(guests);
  }

  async getGuestStats() {
    const totalGuests = await db.select({ count: count() }).from(guests);
    const pendingRSVPs = await db.select({ count: count() }).from(guests).where(sql`${guests.attendance} IS NULL`);
    const confirmed = await db.select({ count: count() }).from(guests).where(eq(guests.attendance, 'attending'));
    const declined = await db.select({ count: count() }).from(guests).where(eq(guests.attendance, 'not-attending'));
    
    // Count plus guests only for confirmed attendees
    const totalPlusGuests = await db
      .select({ count: count() })
      .from(plusGuests)
      .innerJoin(guests, eq(plusGuests.guestId, guests.id))
      .where(eq(guests.attendance, 'attending'));
    
    const totalRSVPs = await db.select({ count: count() }).from(guests).where(sql`${guests.attendance} IS NOT NULL`);

    return {
      totalGuests: totalGuests[0]?.count || 0,
      pendingRSVPs: pendingRSVPs[0]?.count || 0,
      confirmed: confirmed[0]?.count || 0,
      declined: declined[0]?.count || 0,
      totalPlusGuests: totalPlusGuests[0]?.count || 0,
      totalRSVPs: totalRSVPs[0]?.count || 0,
    };
  }

  // Plus guest management
  async getPlusGuestsByGuestId(guestId: number): Promise<PlusGuest[]> {
    return await db.select().from(plusGuests).where(eq(plusGuests.guestId, guestId));
  }

  async getAllPlusGuests(): Promise<PlusGuest[]> {
    return await db.select().from(plusGuests);
  }

  async createPlusGuest(plusGuest: InsertPlusGuest): Promise<PlusGuest> {
    const [newPlusGuest] = await db.insert(plusGuests).values(plusGuest).returning();
    return newPlusGuest;
  }

  async deletePlusGuestsByGuestId(guestId: number): Promise<boolean> {
    const result = await db.delete(plusGuests).where(eq(plusGuests.guestId, guestId));
    return (result.rowCount ?? 0) >= 0; // Return true even if no rows were deleted
  }

  // Guestbook management
  async getApprovedGuestbookMessages(): Promise<GuestbookMessage[]> {
    return await db.select().from(guestbookMessages)
      .where(eq(guestbookMessages.isApproved, true))
      .orderBy(desc(guestbookMessages.submittedAt));
  }

  async getAllGuestbookMessages(): Promise<GuestbookMessage[]> {
    return await db.select().from(guestbookMessages)
      .orderBy(desc(guestbookMessages.submittedAt));
  }

  async createGuestbookMessage(message: InsertGuestbookMessage): Promise<GuestbookMessage> {
    const [newMessage] = await db.insert(guestbookMessages).values(message).returning();
    return newMessage;
  }

  async approveGuestbookMessage(id: number): Promise<GuestbookMessage | undefined> {
    const [approvedMessage] = await db
      .update(guestbookMessages)
      .set({ 
        isApproved: true, 
        approvedAt: sql`NOW()` 
      })
      .where(eq(guestbookMessages.id, id))
      .returning();
    return approvedMessage || undefined;
  }

  async deleteGuestbookMessage(id: number): Promise<boolean> {
    const result = await db.delete(guestbookMessages).where(eq(guestbookMessages.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getGuestbookStats() {
    const totalMessages = await db.select({ count: count() }).from(guestbookMessages);
    const pendingApproval = await db.select({ count: count() }).from(guestbookMessages).where(eq(guestbookMessages.isApproved, false));
    const approved = await db.select({ count: count() }).from(guestbookMessages).where(eq(guestbookMessages.isApproved, true));

    return {
      totalMessages: totalMessages[0]?.count || 0,
      pendingApproval: pendingApproval[0]?.count || 0,
      approved: approved[0]?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();