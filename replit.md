# Overview

Liga MX API is a full-stack web application that provides real-time Liga MX (Mexican football league) match data and push notifications to mobile devices. The system monitors matches from external football APIs, stores match information in a PostgreSQL database, and sends Firebase Cloud Messaging (FCM) notifications to registered devices when matches start or important events occur. The application features a React-based admin dashboard for monitoring system status, viewing match data, and managing notifications.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack Query (React Query) for server state management and API data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom CSS variables for theming

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for match data, device registration, notifications, and system stats
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Real-time Monitoring**: Background service that periodically checks for new matches and sends notifications

## Data Storage
- **Primary Database**: PostgreSQL with Neon serverless database
- **Schema**: Drizzle schema definitions with tables for matches, devices, notifications, and system stats
- **Storage Interface**: Abstracted storage layer with in-memory implementation for development and database implementation for production
- **Database Migrations**: Drizzle Kit for schema migrations and database management

## Authentication and Authorization
- **Device Registration**: FCM token-based device registration without user authentication
- **Admin Access**: Currently no authentication implemented for admin dashboard (development/internal use)

## Background Services
- **Match Monitor**: Automated service that polls external football API for new Liga MX matches
- **Notification System**: Firebase Cloud Messaging integration for push notifications to mobile devices
- **API Integration**: External football API service for fetching live match data and scores

## Development and Deployment
- **Development Environment**: Vite dev server with hot module replacement and error overlay
- **Build Process**: Vite for frontend bundling and esbuild for backend compilation
- **Environment Configuration**: Environment variables for API keys, database URLs, and Firebase configuration
- **Static Asset Serving**: Express serves built frontend assets in production

# External Dependencies

## Third-party Services
- **Neon Database**: Serverless PostgreSQL database hosting
- **Firebase Cloud Messaging**: Push notification service for mobile devices
- **API-Football**: External API service for Liga MX match data and live scores
- **Replit**: Development and hosting platform with specific plugins and integrations

## Core Technology Stack
- **Database**: PostgreSQL with Drizzle ORM and Drizzle Kit
- **Authentication**: Firebase Admin SDK for FCM token management
- **UI Framework**: React with Shadcn/ui components and Radix UI primitives
- **HTTP Client**: Axios for external API requests
- **Development Tools**: Vite, TypeScript, Tailwind CSS, and various development plugins

## API Integrations
- **Football Data**: API-Football service for real-time Liga MX match information
- **Push Notifications**: Firebase Cloud Messaging for device notification delivery
- **Database Connection**: Neon serverless PostgreSQL with connection pooling