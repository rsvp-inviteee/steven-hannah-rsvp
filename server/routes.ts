import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGuestSchema, insertGuestbookMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Guest search endpoint
  app.get("/api/guests/search", async (req, res) => {
    try {
      const { firstName, lastName } = req.query;
      
      if (!firstName || !lastName) {
        return res.status(400).json({ error: "First name and last name are required" });
      }

      const guest = await storage.getGuestByName(firstName as string, lastName as string);
      if (!guest) {
        return res.status(404).json({ error: "Guest not found" });
      }

      const plusGuests = await storage.getPlusGuestsByGuestId(guest.id);
      res.json({ ...guest, plusGuests });
    } catch (error) {
      console.error("Error searching guest:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Submit RSVP
  app.post("/api/rsvp", async (req, res) => {
    try {
      const { guestId, attendance, personalMessage, plusGuests } = req.body;

      if (!guestId || !attendance) {
        return res.status(400).json({ error: "Guest ID and attendance are required" });
      }

      // Update guest RSVP
      const updatedGuest = await storage.updateGuest(guestId, {
        attendance,
        personalMessage: personalMessage || null,
      });

      if (!updatedGuest) {
        return res.status(404).json({ error: "Guest not found" });
      }

      // Delete existing plus guests and add new ones
      await storage.deletePlusGuestsByGuestId(guestId);

      if (attendance === 'attending' && plusGuests && Array.isArray(plusGuests)) {
        for (const plusGuest of plusGuests) {
          if (plusGuest.name && plusGuest.relation) {
            await storage.createPlusGuest({
              guestId,
              name: plusGuest.name,
              relation: plusGuest.relation,
            });
          }
        }
      }

      res.json({ message: "RSVP submitted successfully" });
    } catch (error) {
      console.error("Error submitting RSVP:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get approved guestbook messages
  app.get("/api/guestbook", async (req, res) => {
    try {
      const messages = await storage.getApprovedGuestbookMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching guestbook messages:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Submit guestbook message
  app.post("/api/guestbook", async (req, res) => {
    try {
      const validatedData = insertGuestbookMessageSchema.parse(req.body);
      const message = await storage.createGuestbookMessage(validatedData);
      res.json({ message: "Message submitted for review", id: message.id });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating guestbook message:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin login
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    
    if (username === "StevenHannah2026" && password === "StevenHannah2026") {
      res.json({ success: true, message: "Login successful" });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Admin - Get all guests
  app.get("/api/admin/guests", async (req, res) => {
    try {
      const guests = await storage.getAllGuests();
      const guestsWithPlusGuests = await Promise.all(
        guests.map(async (guest) => {
          const plusGuests = await storage.getPlusGuestsByGuestId(guest.id);
          return { ...guest, plusGuests };
        })
      );
      res.json(guestsWithPlusGuests);
    } catch (error) {
      console.error("Error fetching guests:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Get guest statistics
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const stats = await storage.getGuestStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Create guest
  app.post("/api/admin/guests", async (req, res) => {
    try {
      const validatedData = insertGuestSchema.parse(req.body);
      const guest = await storage.createGuest(validatedData);
      res.json(guest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating guest:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Update guest
  app.put("/api/admin/guests/:id", async (req, res) => {
    try {
      const guestId = parseInt(req.params.id);
      const validatedData = insertGuestSchema.partial().parse(req.body);
      const updatedGuest = await storage.updateGuest(guestId, validatedData);
      
      if (updatedGuest) {
        res.json(updatedGuest);
      } else {
        res.status(404).json({ error: "Guest not found" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error updating guest:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Delete guest
  app.delete("/api/admin/guests/:id", async (req, res) => {
    try {
      const guestId = parseInt(req.params.id);
      const success = await storage.deleteGuest(guestId);
      
      if (success) {
        res.json({ message: "Guest deleted successfully" });
      } else {
        res.status(404).json({ error: "Guest not found" });
      }
    } catch (error) {
      console.error("Error deleting guest:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Delete all guests
  app.delete("/api/admin/guests", async (req, res) => {
    try {
      const success = await storage.deleteAllGuests();
      res.json({ message: "All guests deleted successfully" });
    } catch (error) {
      console.error("Error deleting all guests:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Get all guestbook messages
  app.get("/api/admin/guestbook", async (req, res) => {
    try {
      const messages = await storage.getAllGuestbookMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching all guestbook messages:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Get guestbook statistics
  app.get("/api/admin/guestbook/stats", async (req, res) => {
    try {
      const stats = await storage.getGuestbookStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching guestbook stats:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Approve guestbook message
  app.put("/api/admin/guestbook/:id/approve", async (req, res) => {
    try {
      const messageId = parseInt(req.params.id);
      const approvedMessage = await storage.approveGuestbookMessage(messageId);
      
      if (approvedMessage) {
        res.json(approvedMessage);
      } else {
        res.status(404).json({ error: "Message not found" });
      }
    } catch (error) {
      console.error("Error approving guestbook message:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Delete guestbook message
  app.delete("/api/admin/guestbook/:id", async (req, res) => {
    try {
      const messageId = parseInt(req.params.id);
      const success = await storage.deleteGuestbookMessage(messageId);
      
      if (success) {
        res.json({ message: "Message deleted successfully" });
      } else {
        res.status(404).json({ error: "Message not found" });
      }
    } catch (error) {
      console.error("Error deleting guestbook message:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin - Export CSV
  app.get("/api/admin/export", async (req, res) => {
    try {
      const guests = await storage.getAllGuests();
      const guestsWithPlusGuests = await Promise.all(
        guests.map(async (guest) => {
          const plusGuests = await storage.getPlusGuestsByGuestId(guest.id);
          return { ...guest, plusGuests };
        })
      );

      // Create CSV content
      let csvContent = "First Name,Last Name,Attendance,Message,Plus Guests,Submitted At\n";
      
      for (const guest of guestsWithPlusGuests) {
        const plusGuestNames = guest.plusGuests.map(pg => `${pg.name} (${pg.relation})`).join("; ");
        const row = [
          guest.firstName,
          guest.lastName,
          guest.attendance || "Pending",
          guest.personalMessage || "",
          plusGuestNames,
          guest.submittedAt ? new Date(guest.submittedAt).toISOString() : ""
        ].map(field => `"${field}"`).join(",");
        
        csvContent += row + "\n";
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="wedding-rsvp-export.csv"');
      res.send(csvContent);
    } catch (error) {
      console.error("Error exporting CSV:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}