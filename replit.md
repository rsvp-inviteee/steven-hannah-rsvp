# Wedding RSVP System

## Overview

This is a streamlined full-stack wedding RSVP management system focused on core functionality. The application provides essential wedding management tools including guest RSVP processing and digital guestbook with administrative capabilities. The system features a clean, modern card-based design with lightest khaki backgrounds and brown text/fonts for an elegant, rustic aesthetic.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with custom wedding color palette
- **UI Components**: Radix UI primitives with shadcn/ui components
- **State Management**: TanStack Query for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Animations**: Framer Motion for smooth transitions and interactive elements
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Validation**: Zod schemas shared between frontend and backend
- **Session Management**: Express sessions with PostgreSQL store

### Key Components

#### 1. Database Schema
- **guests**: Main guest list with RSVP status and plus guest allowances
- **plusGuests**: Additional guests brought by main invitees
- **guestbookMessages**: Digital guestbook with approval system

#### 2. Authentication & Authorization
- Simple session-based authentication for admin access
- No user authentication for guest RSVP (search-based access)
- Admin panel protected for wedding management

#### 3. Core Features
- **RSVP System**: Guest search by name and attendance confirmation with plus guest management
- **Digital Guestbook**: Message submission with admin moderation and approval workflow
- **Admin Dashboard**: Comprehensive management for all core features

## Data Flow

1. **Guest Experience**:
   - Search for invitation by name
   - Submit RSVP with attendance choice and plus guests
   - Leave guestbook messages for approval
   - View wedding party roles and seating assignments

2. **Admin Experience**:
   - Manage guest list and RSVP responses
   - Moderate and approve guestbook messages
   - Manage entourage roles and member assignments
   - Create tables and assign seating arrangements
   - Monitor statistics and export data

3. **Database Operations**:
   - Real-time RSVP processing with plus guest tracking
   - Guestbook message approval workflow
   - Seating capacity validation and conflict prevention
   - Entourage role and member management

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management
- **framer-motion**: Animation library
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework

### Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundling for production
- **drizzle-kit**: Database migrations and schema management

## Deployment Strategy

### Platform
- **Hosting**: Replit with autoscale deployment
- **Database**: Neon PostgreSQL serverless
- **Build Process**: Vite for frontend, esbuild for backend
- **Environment**: Node.js 20 with PostgreSQL 16 module

### Build Configuration
- Development: `npm run dev` - Hot reload with tsx
- Production: `npm run build` - Optimized client and server bundles
- Database: `npm run db:push` - Schema migrations via Drizzle

### File Structure
- `client/`: React frontend application
- `server/`: Express backend API
- `shared/`: Common TypeScript schemas and types
- `migrations/`: Database migration files

## User Preferences

Preferred communication style: Simple, everyday language.

## Changelog

- August 8, 2025: English restoration and color update - Converted all interface text from Filipino back to English. Updated deadline to "August 20, 2025". Changed color scheme from brown (#5c4523) to dark gray (#333333) throughout the application. Updated admin dashboard tabs to use black background. Restored digital guestbook message form functionality while keeping RSVP form simplified without personal messages.
- January 5, 2025: Filipino localization - Updated RSVP form to use Filipino text: "Pangalan:" for name search, "Makakadalo ka ba?" for attendance question, and Filipino radio button options with bullet points. Changed deadline to "Oktubre 18, 2025". Removed "Please respond..." text and "Leave a Message" functionality from both RSVP and guestbook forms.
- July 4, 2025: Major customization - Updated color scheme to khaki/brown theme with lightest khaki (#F5F5DC) backgrounds and brown text. Simplified navigation to only show Digital Guestbook. Added sample data for testing with 5 guests and 3 guestbook messages.
- June 27, 2025: Major streamlining - Removed hero section, photo gallery, our story, event details, timeline, FAQ, dress code, music player, and decorative animations. Simplified navigation to focus on core features: RSVP, digital guestbook, entourage, and seating management.
- June 27, 2025: Initial setup