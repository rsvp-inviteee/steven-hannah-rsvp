
const { db } = require('./db.js');
const { guests, entourageRoles } = require('../shared/schema.js');

async function seedEntourageGuests() {
  try {
    console.log('Starting to seed entourage guests...');

    // Get all existing roles
    const roles = await db.select().from(entourageRoles);
    console.log('Found roles:', roles.map(r => r.name));

    // Define guests for each role
    const guestData = {
      'Officiant': [
        { firstName: 'Father', lastName: 'Rodriguez', allowedPlusGuests: 0 },
        { firstName: 'Pastor', lastName: 'Williams', allowedPlusGuests: 0 }
      ],
      'Maid of Honor': [
        { firstName: 'Sarah', lastName: 'Johnson', allowedPlusGuests: 1 },
        { firstName: 'Emily', lastName: 'Davis', allowedPlusGuests: 1 }
      ],
      'Best Man': [
        { firstName: 'Michael', lastName: 'Thompson', allowedPlusGuests: 1 },
        { firstName: 'David', lastName: 'Wilson', allowedPlusGuests: 1 }
      ],
      'Bridesmaids': [
        { firstName: 'Jessica', lastName: 'Martinez', allowedPlusGuests: 1 },
        { firstName: 'Ashley', lastName: 'Garcia', allowedPlusGuests: 1 },
        { firstName: 'Amanda', lastName: 'Brown', allowedPlusGuests: 1 },
        { firstName: 'Rachel', lastName: 'Jones', allowedPlusGuests: 1 }
      ],
      'Groomsmen': [
        { firstName: 'Christopher', lastName: 'Miller', allowedPlusGuests: 1 },
        { firstName: 'Matthew', lastName: 'Taylor', allowedPlusGuests: 1 },
        { firstName: 'Andrew', lastName: 'Anderson', allowedPlusGuests: 1 },
        { firstName: 'Joshua', lastName: 'Thomas', allowedPlusGuests: 1 }
      ],
      'Flower Girl': [
        { firstName: 'Sophia', lastName: 'Jackson', allowedPlusGuests: 0 },
        { firstName: 'Isabella', lastName: 'White', allowedPlusGuests: 0 }
      ],
      'Ring Bearer': [
        { firstName: 'Ethan', lastName: 'Harris', allowedPlusGuests: 0 },
        { firstName: 'Noah', lastName: 'Martin', allowedPlusGuests: 0 }
      ],
      'Parents of the Bride': [
        { firstName: 'Robert', lastName: 'Smith', allowedPlusGuests: 0 },
        { firstName: 'Linda', lastName: 'Smith', allowedPlusGuests: 0 }
      ],
      'Parents of the Groom': [
        { firstName: 'James', lastName: 'Johnson', allowedPlusGuests: 0 },
        { firstName: 'Mary', lastName: 'Johnson', allowedPlusGuests: 0 }
      ],
      'Ushers': [
        { firstName: 'Daniel', lastName: 'Lee', allowedPlusGuests: 1 },
        { firstName: 'Ryan', lastName: 'Clark', allowedPlusGuests: 1 },
        { firstName: 'Kevin', lastName: 'Lewis', allowedPlusGuests: 1 }
      ],
      'Readers': [
        { firstName: 'Margaret', lastName: 'Walker', allowedPlusGuests: 1 },
        { firstName: 'Patricia', lastName: 'Hall', allowedPlusGuests: 1 }
      ]
    };

    // Add guests for each role
    for (const role of roles) {
      const roleGuests = guestData[role.name] || [];
      
      for (const guestInfo of roleGuests) {
        const newGuest = await db.insert(guests).values({
          firstName: guestInfo.firstName,
          lastName: guestInfo.lastName,
          entourageRoleId: role.id,
          allowedPlusGuests: guestInfo.allowedPlusGuests,
          attendance: 'attending',
          personalMessage: `Happy to be part of Ken & Sam's special day!`,
          submittedAt: new Date()
        }).returning();

        console.log(`Added ${guestInfo.firstName} ${guestInfo.lastName} to ${role.name}`);
      }
    }

    console.log('Successfully seeded all entourage guests!');
  } catch (error) {
    console.error('Error seeding entourage guests:', error);
  } finally {
    process.exit(0);
  }
}

seedEntourageGuests();
