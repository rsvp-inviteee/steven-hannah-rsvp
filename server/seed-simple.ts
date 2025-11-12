import { storage } from "./storage";

async function seedData() {
  console.log("Seeding database with sample data...");

  try {
    // Create sample guests
    const sampleGuests = [
      { firstName: "John", lastName: "Smith", allowedPlusGuests: 1 },
      { firstName: "Emily", lastName: "Johnson", allowedPlusGuests: 2 },
      { firstName: "Michael", lastName: "Brown", allowedPlusGuests: 0 },
      { firstName: "Sarah", lastName: "Davis", allowedPlusGuests: 1 },
      { firstName: "David", lastName: "Wilson", allowedPlusGuests: 2 },
    ];

    console.log("Creating guests...");
    for (const guest of sampleGuests) {
      await storage.createGuest(guest);
      console.log(`Created guest: ${guest.firstName} ${guest.lastName}`);
    }

    // Create sample guestbook messages
    const sampleMessages = [
      {
        name: "Alex Rodriguez",
        relationship: "College Friend",
        message: "Wishing you both a lifetime of love and happiness! Can't wait to celebrate with you.",
      },
      {
        name: "Maria Garcia",
        relationship: "Family Friend",
        message: "So excited for your special day! You two are perfect for each other.",
      },
      {
        name: "James Thompson",
        relationship: "Coworker",
        message: "Congratulations on your engagement! Looking forward to the wedding.",
      },
    ];

    console.log("Creating guestbook messages...");
    for (const message of sampleMessages) {
      await storage.createGuestbookMessage(message);
      console.log(`Created message from: ${message.name}`);
    }

    console.log("Sample data seeded successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedData().then(() => process.exit(0));
}

export { seedData };