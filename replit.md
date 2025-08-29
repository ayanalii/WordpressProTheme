# ProTools - Professional Multi-Utility Platform

## Overview

ProTools is a comprehensive multi-utility web application built as a full-stack TypeScript project. It provides a professional-grade platform with various productivity tools including QR code generators, image converters, password generators, and text processing utilities. The application features a modern React frontend with shadcn/ui components, an Express.js backend, and PostgreSQL database integration. It's designed with a focus on user experience, scalability, and maintainability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for fast development and optimized production builds
- **Theme System**: Dark/light mode support with system preference detection

### Backend Architecture
- **Runtime**: Node.js with TypeScript and ES modules
- **Framework**: Express.js for REST API endpoints
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **File Handling**: Multer middleware for file uploads
- **API Design**: RESTful endpoints with structured error handling

### Database Schema Design
- **Users**: Core user management with role-based access (user/admin)
- **Tools & Categories**: Hierarchical tool organization system
- **Usage Tracking**: Comprehensive analytics for tool usage patterns
- **File Management**: Upload tracking with status management
- **User Preferences**: Favorites system for personalized experience
- **Sessions**: Secure session storage for authentication

### Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect protocol
- **Session Strategy**: Server-side sessions with PostgreSQL storage
- **Security**: HTTP-only secure cookies with CSRF protection
- **Role Management**: Admin and user role distinction
- **Middleware**: Route-level authentication guards

## External Dependencies

### Database & Storage
- **PostgreSQL**: Primary database via Neon serverless platform
- **Session Store**: connect-pg-simple for PostgreSQL session storage

### Authentication Services
- **Replit Auth**: OpenID Connect authentication provider
- **Passport.js**: Authentication middleware with OpenID strategy

### UI & Styling Libraries
- **Radix UI**: Comprehensive set of accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Web fonts (Inter, DM Sans, Fira Code, Geist Mono)

### Development & Build Tools
- **TypeScript**: Static type checking across frontend and backend
- **Vite**: Frontend build tool with HMR and optimizations
- **ESBuild**: Backend bundling for production deployment
- **Drizzle Kit**: Database migration and schema management

### Runtime Dependencies
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition
- **Date-fns**: Date manipulation and formatting utilities