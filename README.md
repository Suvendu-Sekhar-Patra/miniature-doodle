# Multi-Tenant Feature Flag Management System

A full-stack, multi-tenant feature flag management system built for SaaS applications. The system allows a global Super Admin to provision organizations, Organization Admins to manage feature flags within their isolated tenant, and End Users to query flag statuses.

## 🚀 Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (using `pg`)
- **Frontend**: React.js (via Vite)
- **Styling**: Tailwind CSS
- **Authentication**: Custom JWT implementation (`jsonwebtoken` & `bcryptjs`)
- **Architecture**: MVC (Model-View-Controller) Pattern for the backend API
- **API Documentation**: Swagger UI (OpenAPI 3.0)

## 📂 Project Structure
The repository is structured as a monorepo containing 4 main applications:
- **`backend/`**: Express API handling database connections, authentication, and routing.
- **`super-admin-app/`**: React frontend for Super Admins to log in and create new organizations.
- **`admin-app/`**: React frontend for Organization Admins to sign up, log in, and manage feature flags specific to their tenant.
- **`user-app/`**: React frontend for End Users to verify if a specific feature is enabled for their organization.

## 🛠️ Setup & Installation

### 1. Database Configuration (PostgreSQL)
You must have a local instance of PostgreSQL running.
1. Create a database named `feature_flags` in your PostgreSQL instance.
2. Open `backend/.env`.
3. Update the `DATABASE_URL` with your local PostgreSQL credentials:
   ```env
   DATABASE_URL=postgresql://<USERNAME>:<PASSWORD>@localhost:5432/feature_flags
   JWT_SECRET=supersecret
   PORT=3001
   ```
*(The backend will automatically create all necessary tables upon a successful connection).*

### 2. Install Dependencies
You need to install dependencies for the backend and all three frontends.
Open separate terminal windows and run:
```bash
# Terminal 1 - Backend
cd backend
npm install

# Terminal 2 - Super Admin App
cd super-admin-app
npm install

# Terminal 3 - Admin App
cd admin-app
npm install

# Terminal 4 - User App
cd user-app
npm install
```

## 🏃‍♂️ How to Run
Once dependencies are installed and the database is configured, start all servers simultaneously.

```bash
# Terminal 1 - Backend (Runs on Port 3001)
cd backend
npm run dev

# Terminal 2 - Super Admin App (Runs on Port 5173)
cd super-admin-app
npm run dev

# Terminal 3 - Admin App (Runs on Port 5174)
cd admin-app
npm run dev

# Terminal 4 - User App (Runs on Port 5175)
cd user-app
npm run dev
```

## 📚 API Documentation (Swagger)
The backend includes auto-generated Swagger documentation. Once the backend server is running, you can view the interactive API docs at:
👉 **[http://localhost:3001/api-docs](http://localhost:3001/api-docs)**

## 🧪 Testing the Flow

1. **Log in as Super Admin**: 
   - Navigate to `http://localhost:5173`
   - Use the default credentials:
     - **Email**: `admin@super.com`
     - **Password**: `superpassword`
   - Create a new Organization (e.g., "Byepo").

2. **Sign up as an Organization Admin**:
   - Navigate to `http://localhost:5174`
   - Select "Byepo" from the organization dropdown.
   - Enter your email and password to create an admin account.
   - Log in and create a new feature flag (e.g., `b2b_checkout`).

3. **Verify as an End User**:
   - Navigate to `http://localhost:5175`
   - Select "Byepo" from the organization dropdown.
   - Enter `b2b_checkout` as the feature key.
   - The system will return whether the feature is enabled or disabled!
