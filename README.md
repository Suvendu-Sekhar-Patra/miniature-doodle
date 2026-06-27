# Multi-Tenant Feature Flag Management System

A robust, full-stack multi-tenant feature flag management system designed to support SaaS applications. This system enables global Super Admins to provision organizations, Organization Admins to manage feature flags within their isolated tenants, and End Users to query feature availability. 

The architecture is built with a heavy emphasis on a scalable backend, utilizing an MVC pattern, the Prisma ORM, and custom JWT authentication.

---

## 🏗️ System Architecture

The project is structured as a monorepo consisting of one centralized backend and three distinct frontend applications tailored to specific user roles.

### High-Level Flow
1. **Frontend Clients** interact with the backend via a RESTful API.
2. **Express API** intercepts requests, routing them through JWT authentication and role-based authorization middleware.
3. **Controllers** validate input and execute business logic.
4. **Prisma ORM (Models)** securely interfaces with the PostgreSQL database, ensuring strict data isolation between tenants.

### Tech Stack
- **Backend Core**: Node.js, Express.js
- **Database ORM**: Prisma Client
- **Database**: PostgreSQL
- **Authentication**: Custom JWT (`jsonwebtoken`) & password hashing (`bcryptjs`)
- **API Documentation**: Swagger UI (OpenAPI 3.0)
- **Frontend Clients**: React.js (Vite) + Tailwind CSS

---

## ⚙️ Backend Deep Dive

The backend (`/backend`) is the core engine of the system, engineered for maintainability, security, and performance.

### Directory Structure
```text
backend/
├── controllers/       # Business logic (superAdmin, admin, user)
├── middleware/        # JWT Authentication and Role-based access control
├── models/            # Data access layer abstracting Prisma calls
├── prisma/            # Prisma schema and database migrations
├── routes/            # Express router definitions mapping to controllers
├── swagger.json       # Centralized OpenAPI 3.0 API documentation
└── server.js          # Express app initialization and global config
```

### Database Schema (Prisma)
The database enforces strict relational integrity and multi-tenant isolation.
- **Organization**: Represents a tenant in the system.
- **User**: Represents organization administrators (linked to an `organizationId`).
- **FeatureFlag**: Represents a toggleable feature (linked to an `organizationId`). Enforces a unique composite constraint on `[organizationId, featureKey]` to prevent key collisions within the same tenant.

### Security & Authentication
No third-party auth providers are used. The system relies on a custom implementation:
- **Stateless Sessions**: JWT tokens are issued upon login and carry the user's `id`, `organization_id`, and `role`.
- **Role-Based Middleware**: `requireSuperAdmin` and `requireOrgAdmin` middleware strictly validate the JWT payload before allowing access to protected routes.
- **Tenant Isolation**: Backend models dynamically inject the `organizationId` from the verified JWT into Prisma queries, preventing Cross-Tenant Data Leaks.

---

## 👥 System Roles

1. **Super Admin**: A global software host using static, config-based credentials (`admin@super.com`). Capable of creating and monitoring multiple isolated organizations.
2. **Organization Admin**: Bound to a specific tenant. Capable of signing up, authenticating, and performing full CRUD operations on feature flags strictly within their organization's scope.
3. **End User**: Unauthenticated end-users who can verify if a specific feature key is enabled for their organization via a streamlined checker interface.

---

## 🚀 Setup & Installation

### 1. Database Configuration (PostgreSQL)
Ensure you have a local PostgreSQL instance running. Create a blank database named `feature_flags`.
Create an `.env` file in the `backend/` directory:
```env
# Replace <USERNAME> and <PASSWORD> with your local Postgres credentials
DATABASE_URL=postgresql://<USERNAME>:<PASSWORD>@localhost:5432/feature_flags
JWT_SECRET=supersecret_key_change_in_production
PORT=3001
```

### 2. Run Prisma Migrations
Sync the Prisma schema with your PostgreSQL database to generate the tables.
```bash
cd backend
npm install
npx prisma db push
```

### 3. Install Frontend Dependencies
Open separate terminal windows for each application:
```bash
# Super Admin App
cd super-admin-app && npm install

# Admin App
cd admin-app && npm install

# User App
cd user-app && npm install
```

---

## 🏃‍♂️ Running the System

Start all four micro-applications simultaneously in separate terminal windows:

```bash
cd backend && npm run dev              # Backend API (Port 3001)
cd super-admin-app && npm run dev      # Super Admin UI (Port 5173)
cd admin-app && npm run dev            # Org Admin UI (Port 5174)
cd user-app && npm run dev             # End User UI (Port 5175)
```

### 📚 API Documentation (Swagger)
The backend features an interactive Swagger UI for API exploration. Once the backend is running, navigate to:
👉 **[http://localhost:3001/api-docs](http://localhost:3001/api-docs)**

---

## 🧪 Testing the E2E Flow

1. **Provision a Tenant**: Navigate to the Super Admin App (`http://localhost:5173`). Log in using `admin@super.com` / `superpassword`. Create a new organization (e.g., "Acme Corp").
2. **Manage Flags**: Navigate to the Admin App (`http://localhost:5174`). Select "Acme Corp", sign up with a new email, and log in. Create a feature flag (e.g., `beta_dashboard`).
3. **Check Status**: Navigate to the User App (`http://localhost:5175`). Select "Acme Corp" and enter the feature key `beta_dashboard` to see its live status.
