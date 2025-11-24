# SignalQueue

A comprehensive Laboratory Request Management System designed to streamline service ordering, fulfillment, and oversight across multiple laboratory environments.

## Overview

SignalQueue is a web-based application that enables:
- **Request Entry**: End users can search, select, and order laboratory services
- **Request Manager**: Lab managers can configure service offerings and manage order fulfillment
- **Lab Governance**: Senior leadership can oversee operations across all labs

## Features

### Order Management
- Create, modify, duplicate, and cancel service orders
- Associate orders with projects and studies
- Add required and ad-hoc tasks to orders
- Track order status through the fulfillment lifecycle
- Filter and search orders by multiple criteria

### Service Catalog
- Configure service offerings with custom fields
- Define required and optional tasks per service
- Lab-scoped service visibility and management
- Dynamic form generation based on service configuration

### Collaboration
- Comment system for order communication
- Subscribe to orders for notifications
- Link related orders (duplicates, follow-ups)
- File attachments (schema ready, upload functionality to be implemented)

### Access Control
- Role-based access (User, Lab Manager, Lab Governance, Admin)
- Lab-scoped data isolation
- Business unit separation
- SSO-ready authentication (mock implementation for development)

### Notifications & Audit
- Email-ready notification system for key events
- Comprehensive audit logging
- Order history tracking
- Subscription-based updates

## Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (SSO-ready)

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI, Heroicons

## Project Structure

```
SignalQueue/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API client
│   │   ├── store/         # State management
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── package.json
│
├── server/                # Node.js backend
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Express middleware
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utilities
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.ts        # Seed data
│   └── package.json
│
└── package.json           # Root workspace config
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 12+

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SignalQueue
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**

   Create a PostgreSQL database:
   ```bash
   createdb signalqueue
   ```

   Configure the server environment:
   ```bash
   cd server
   cp .env.example .env
   ```

   Edit `server/.env` and set your database URL:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/signalqueue"
   ```

4. **Initialize the database**
   ```bash
   cd server
   npm run db:push
   ```

5. **Seed sample data** (optional but recommended)
   ```bash
   npx tsx prisma/seed.ts
   ```

### Running the Application

From the root directory:

```bash
# Development mode (runs both client and server)
npm run dev

# Or run separately:
npm run dev:client   # Frontend only (http://localhost:3000)
npm run dev:server   # Backend only (http://localhost:5000)
```

### Default Users

After seeding, you can log in with these accounts:

| Email | Role | Password |
|-------|------|----------|
| user@example.com | User | password123 |
| manager@example.com | Lab Manager | password123 |
| governance@example.com | Lab Governance | password123 |
| admin@example.com | Admin | password123 |

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Orders
- `GET /api/orders` - List orders (with filters)
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order
- `POST /api/orders/:id/cancel` - Cancel order
- `POST /api/orders/:id/duplicate` - Duplicate order
- `POST /api/orders/:id/comments` - Add comment
- `POST /api/orders/:id/subscribe` - Subscribe to order
- `DELETE /api/orders/:id/subscribe` - Unsubscribe
- `POST /api/orders/:id/tasks` - Add task to order

### Services
- `GET /api/services` - List service offerings
- `GET /api/services/:id` - Get service details
- `POST /api/services` - Create service (Lab Manager+)
- `PUT /api/services/:id` - Update service (Lab Manager+)

### Master Data
- `GET /api/master-data/projects` - List projects
- `POST /api/master-data/projects` - Create project (Lab Manager+)
- `GET /api/master-data/study-types` - List study types
- `POST /api/master-data/study-types` - Create study type (Lab Manager+)
- `GET /api/master-data/task-types` - List task types (optionally by lab)
- `POST /api/master-data/task-types` - Create task type (Lab Manager+)

### Labs
- `GET /api/labs` - List labs
- `GET /api/labs/:id` - Get lab details

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read

## Database Schema

Key entities:
- **User**: System users with roles
- **Lab**: Laboratory units with business unit isolation
- **ServiceOffering**: Configurable service catalog items
- **Order**: Service requests with status tracking
- **Task**: Work items within orders
- **CustomField**: Dynamic form fields per service
- **Project**: Cross-lab project entities
- **Comment**: Order discussions
- **OrderSubscription**: Notification subscriptions
- **AuditLog**: Comprehensive activity tracking
- **Notification**: User notifications

## Key Requirements Implemented

### Order Creation & Management (Requirements 1-7)
- ✅ Service selection with search/filter
- ✅ Required and ad-hoc tasks
- ✅ Order duplication with task inheritance
- ✅ Order modification controls (owner + status-based)
- ✅ View-only access to others' tasks
- ✅ Order cancellation

### Order Relationships (Requirements 8-11)
- ✅ Duplicate any order regardless of status
- ✅ Configuration change isolation
- ✅ Explicit duplicate relationships
- ✅ General order relationships

### Viewing & Filtering (Requirements 12-16)
- ✅ Personal orders view
- ✅ Status filtering
- ✅ My orders vs all orders toggle
- ✅ Advanced filtering (service, study, project, assignee, date)
- ✅ Status update request capability

### Comments & History (Requirements 17-20)
- ✅ Comprehensive history tracking
- ✅ Comment system
- ✅ Order subscriptions
- ✅ Subscription management

### Notifications (Requirement 21)
- ✅ Event-based notifications (created, modified, commented, etc.)
- ✅ Consolidated notifications
- ⚠️  Email delivery (schema ready, SMTP integration needed)

### Request Manager (Requirements 22-37)
- ✅ Service offering templates
- ✅ Service availability configuration
- ✅ Custom fields with multiple types
- ✅ User-defined dropdowns
- ✅ Master lists (projects, study types, task types)
- ✅ Lab-scoped task types
- ✅ Order progression view
- ✅ Assignment capabilities
- ✅ Operations dashboard
- ✅ Subscription management

### Lab Governance (Requirements 38-42)
- ✅ Global visibility for senior users
- ✅ Lab Governance dashboard
- ✅ Alert indicators (client-side ready)
- ✅ Editing capabilities
- ✅ Attachments visibility (schema ready)

### Security & Access Control (Requirements 43-49)
- ✅ Role-based access model
- ✅ Business unit isolation
- ✅ Lab-based manager groups
- ✅ SSO-ready architecture (mock for dev)
- ⚠️  Encryption at rest/transit (depends on deployment)

### Audit & Administration (Requirements 50-52)
- ✅ Comprehensive audit logging
- ✅ Application-level activity tracking
- ✅ User lifecycle support

### Non-Functional (Requirements 53-58)
- ✅ Web-based UI
- ✅ Scalable architecture
- ✅ Integration-ready design
- ⚠️  Production deployment needed for full validation

## Development

### Database Commands

```bash
cd server

# Generate Prisma Client
npm run db:generate

# Push schema changes to database (development)
npm run db:push

# Create and run migrations (production)
npm run db:migrate

# Open Prisma Studio (database GUI)
npm run db:studio
```

### Build for Production

```bash
# Build both client and server
npm run build

# Start production server
npm start
```

## Deployment Considerations

### Environment Variables
Set these in production:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Strong secret for JWT signing
- `NODE_ENV=production`
- `PORT` - Server port (default 5000)

### Database
- Use connection pooling for production
- Enable SSL for database connections
- Set up regular backups
- Consider read replicas for scaling

### Application
- Use a reverse proxy (nginx, Apache)
- Enable HTTPS/TLS
- Set up logging aggregation
- Configure monitoring and alerts
- Implement rate limiting
- Set up SMTP for email notifications

### SSO Integration
Replace the mock authentication in `server/src/routes/auth.ts` with your organization's identity provider:
- SAML 2.0
- OAuth 2.0 / OpenID Connect
- LDAP/Active Directory
- Or other enterprise SSO solution

## Future Enhancements

- File upload/download functionality
- Advanced dashboard analytics
- Automated email notifications
- Real-time updates with WebSockets
- Export capabilities (CSV, PDF)
- Advanced reporting
- Mobile app
- Integration with LIMS systems
- Barcode/QR code support
- Resource scheduling

## License

[Your License Here]

## Support

For issues, questions, or contributions, please contact [your contact information].
