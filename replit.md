# Overview

This is a full-stack news portal application called "BeritaNusantara" - an Indonesian news website built with React (frontend) and Express.js (backend). The application provides a complete news management system with user authentication, article management, and a modern, responsive user interface. Users can browse news articles by category, search for content, and administrators can manage articles through a dedicated dashboard.

**Latest Update (August 14, 2025)**: Application has been configured for deployment on Cloudflare Pages with D1 database support, replacing the previous PostgreSQL setup.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui design system for accessible, customizable components
- **Styling**: Tailwind CSS for utility-first styling with custom CSS variables for theming
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful endpoints with proper HTTP status codes and error handling

## Data Storage
- **Primary Database**: SQLite with Cloudflare D1 for production, better-sqlite3 for development
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Database Tables**: 
  - Users table for authentication (id, username, password, role, createdAt, updatedAt)
  - Articles table for news content (id, title, content, excerpt, category, imageUrl, source, slug, readTime, viewCount, isBreaking, timestamps)
- **Connection**: Direct SQLite connections with D1 binding for Cloudflare Pages

## Authentication & Authorization
- **Authentication Method**: JWT tokens stored in localStorage
- **Password Security**: bcrypt hashing with salt rounds
- **Role-Based Access**: Admin and user roles with protected admin routes
- **Token Management**: Automatic token validation and expiration handling
- **Protected Routes**: Middleware-based route protection for admin functionality

## Key Features & Components
- **News Categories**: Politik, Ekonomi, Teknologi, Olahraga, Hiburan, Dunia, Trending
- **Article Management**: Full CRUD operations for articles with slug-based URLs
- **Search Functionality**: Real-time search across article titles and content
- **Responsive Design**: Mobile-first design with adaptive layouts
- **Dark/Light Theme**: Context-based theme switching with localStorage persistence
- **Breaking News**: Special highlighting for urgent news items
- **View Tracking**: Article view count tracking for analytics

# External Dependencies

## Core Framework Dependencies
- **better-sqlite3**: Local SQLite database for development
- **@cloudflare/workers-types**: TypeScript support for Cloudflare Workers/Pages
- **wrangler**: Cloudflare CLI tool for development and deployment
- **drizzle-orm & drizzle-kit**: Type-safe ORM and database toolkit
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **bcrypt**: Password hashing and security
- **jsonwebtoken**: JWT token generation and validation

## UI & Styling Libraries
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Conditional className utility
- **lucide-react**: Icon library for consistent iconography

## Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **@vitejs/plugin-react**: React support for Vite
- **@replit/vite-plugin-***: Replit-specific development enhancements

## Additional Utilities
- **date-fns**: Date manipulation and formatting with Indonesian locale support
- **zod**: Runtime type validation and schema parsing
- **nanoid**: Unique ID generation for database records

# Deployment Configuration

## Cloudflare Pages Setup
- **Platform**: Cloudflare Pages for static hosting and serverless functions
- **Database**: Cloudflare D1 (SQLite-based) for production data storage
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Functions**: Cloudflare Pages Functions for API endpoints

## Environment Setup
- **Development**: Local SQLite database (`dev.db`) with better-sqlite3
- **Production**: Cloudflare D1 database with serverless architecture
- **Configuration Files**: 
  - `wrangler.toml`: Cloudflare project configuration
  - `_headers`: Security headers for static assets
  - `_redirects`: URL redirections and SPA routing
  - `functions/`: Serverless functions for API endpoints

## Database Migration
- **Schema**: Converted from PostgreSQL to SQLite syntax
- **Tables**: Users and Articles with proper SQLite data types
- **Seeding**: Automated data seeding with sample news articles
- **Admin Account**: Default admin user (sigitsetiadi/24032000)

## Key Files for Cloudflare Deployment
- `/wrangler.toml`: Project and D1 database configuration
- `/functions/api/[...path].ts`: API route handler for Cloudflare Pages
- `/functions/_middleware.ts`: Database initialization middleware
- `/_headers`: HTTP security headers
- `/_redirects`: Client-side routing support
- `/cloudflare-d1-setup.md`: Complete deployment instructions