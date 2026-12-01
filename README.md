# Insteva — Smart Institute Management Platform

<p align="center">
  **Smarter Institutions. Better Experiences.**
</p>

<p align="center">
  A modern, scalable and secure institute management mobile application designed to streamline academic administration, student operations and institutional workflows.
</p>

<p align="center">
  ![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=for-the-badge&logo=react&logoColor=white)
  ![Expo](https://img.shields.io/badge/Expo_SDK-58-000020?style=for-the-badge&logo=expo)
  ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
  ![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
</p>

---

## Overview

**Insteva** is a full-stack institute management solution built to simplify the administrative and operational challenges faced by educational institutions.

The platform provides a centralized digital workspace for managing students, teachers, attendance, fee records and institutional analytics through a modern mobile-first interface backed by a RESTful API and a relational database.

Rather than relying on disconnected spreadsheets and manual administrative processes, Insteva brings essential institutional operations into a unified application.

### Project Objectives

- Digitize institutional administration and academic workflows.
- Centralize student and teacher information.
- Simplify daily attendance management.
- Maintain structured fee and payment records.
- Provide data-driven institutional insights.
- Implement secure authentication and role-based authorization.
- Establish a scalable backend architecture for future expansion.

---

## Core Features

### 1. Secure Authentication & Institute Management

- Institute registration and onboarding.
- Email-based login with institute identification.
- JWT-based authentication.
- Persistent session management.
- Protected API endpoints.
- Role-based authorization.
- Secure password hashing using bcrypt.

### 2. Student Management

A centralized student directory with complete CRUD functionality.

- Create new student records.
- Retrieve institute-specific student information.
- Update student details.
- Manage student active/inactive status.
- View student statistics.
- Maintain institute-scoped student data.

**Operations:** Create, Read, Update and Delete.

### 3. Attendance Management

A dedicated attendance module for maintaining daily academic attendance records.

- Retrieve the student attendance roster.
- Mark students as Present, Absent, Late or Leave.
- Maintain date-specific attendance records.
- Update existing attendance entries.
- Generate daily attendance summaries.

### 4. Fee Management

Structured fee administration with payment tracking.

- Create and assign fee records.
- Retrieve student fee information.
- Maintain payment history.
- Calculate paid and outstanding balances.
- Prevent payment entries that exceed the outstanding amount.

*Note: The current module records payments internally; it does not represent a live payment gateway integration.*

### 5. Teacher Management

Centralized teacher administration.

- Create teacher accounts.
- Retrieve teacher records.
- Associate teachers with the appropriate institutional role.
- Activate or deactivate teacher accounts.
- Enforce authorization for administrative operations.

### 6. Reports & Analytics

An institutional overview backed by database aggregation.

- Student statistics.
- Attendance summaries.
- Fee collection and outstanding summaries.
- Date-range-based reporting.
- Daily attendance trends.

### 7. Dashboard

A centralized workspace designed to provide quick access to important institutional information.

- Total student count.
- Active and inactive student counts.
- Institutional overview.
- Navigation to core management modules.
- API-driven dashboard statistics.

---

## Technology Stack

The application follows a full-stack architecture with a native mobile frontend, RESTful backend and relational data persistence layer.

| Layer | Technology |
|---|---|
| Mobile Application | React Native |
| Framework | Expo SDK 58 |
| Navigation | Expo Router |
| Programming Language | TypeScript |
| UI Components | React Native Components |
| Application State | React Hooks & Context API |
| Local Secure Storage | Expo SecureStore |
| Web Storage | AsyncStorage |
| Backend Runtime | Node.js |
| Backend Framework | Express.js 5 |
| API Architecture | RESTful API |
| Database | PostgreSQL |
| Database Driver | node-postgres (`pg`) |
| Authentication | JSON Web Token |
| Password Hashing | bcryptjs |
| Input Validation | Zod |
| Security Middleware | Helmet |
| Cross-Origin Requests | CORS |
| API Logging | Morgan |

---

## System Architecture

Insteva follows a layered client-server architecture.

```text
                  INSTЕVA MOBILE APPLICATION
                           |
                           |
                     Expo Router
                           |
                           |
                   React Native Screens
                           |
                           |
                    Auth Context
                           |
                           |
                     API Services
                           |
                           |
                  HTTP / JSON Requests
                           |
                           v
                  EXPRESS.JS API SERVER
                       Port 5000
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
         Auth API      Student API    Teacher API
             |             |             |
             +-------------+-------------+
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
       Attendance API   Fees API     Reports API
             |             |             |
             +-------------+-------------+
                           |
                           v
                   Middleware Layer
                           |
              +------------+------------+
              |                         |
              v                         v
       Authentication              Authorization
           (JWT)                    (RBAC)
              |                         |
              +------------+------------+
                           |
                           v
                    PostgreSQL
                     Database
```

### Architectural Principles

**Separation of Concerns**

The mobile interface, API communication, business logic, validation and database operations are organized into separate layers.

**RESTful Resource Design**

The backend exposes resource-oriented HTTP endpoints using standard methods such as GET, POST and PATCH.

**Multi-Tenant Data Isolation**

Database queries use the authenticated user's institute context to scope institutional data and prevent cross-institute access through application-level authorization and query restrictions.

**Transactional Data Integrity**

Database transactions are used for operations that require multiple coordinated writes, such as institute registration and attendance or payment updates.

---

## Project Structure

```text
StudentManagementApp/
│
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx
│   │   ├── students.tsx
│   │   ├── attendance.tsx
│   │   ├── fees.tsx
│   │   ├── api.tsx
│   │   └── _layout.tsx
│   │
│   ├── login.tsx
│   ├── teachers.tsx
│   ├── reports.tsx
│   ├── profile.tsx
│   └── _layout.tsx
│
├── components/
│
├── constants/
│   └── theme.ts
│
├── context/
│   └── auth-context.tsx
│
├── services/
│   ├── api.ts
│   ├── auth.ts
│   ├── token-storage.ts
│   ├── dashboard-api.ts
│   ├── attendance-api.ts
│   ├── fees-api.ts
│   ├── teachers-api.ts
│   └── reports-api.ts
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── scripts/
│   │   └── migrate.js
│   │
│   ├── .env
│   └── package.json
│
├── assets/
│
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

---

## Database Architecture

Insteva uses PostgreSQL as its primary relational data store.

The database schema is structured around institutional ownership and relational integrity.

### Main Database Entities

| Table | Responsibility |
|---|---|
| `institutes` | Institute information and tenant identification |
| `users` | User identity and authentication data |
| `roles` | Application access roles |
| `user_roles` | User-to-role relationships |
| `students` | Student master records |
| `attendance_records` | Daily attendance information |
| `fee_items` | Student fee assignments |
| `fee_payments` | Recorded fee transactions |
| `schema_migrations` | Database migration history |

### Database Design Principles

- Relational modeling with primary and foreign keys.
- Referential integrity through database constraints.
- Parameterized SQL queries.
- Transaction-based updates.
- Institute-scoped data access.
- Migration-based schema evolution.
- Indexed lookup paths for frequently accessed records.

### Migration History

```text
001_initial_schema
002_attendance
003_fee_management
```

Migrations are maintained as versioned SQL files and executed through the project's migration runner.

---

## REST API Documentation

**Base URL**

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new institute |
| POST | `/auth/login` | Authenticate an account |
| GET | `/auth/me` | Retrieve authenticated user |

### Students

| Method | Endpoint | Description |
|---|---|---|
| GET | `/students` | Retrieve student records |
| POST | `/students` | Create a student |
| GET | `/students/:id` | Retrieve a specific student |
| PATCH | `/students/:id` | Update student information |
| DELETE | `/students/:id` | Delete a student |
| GET | `/students/stats` | Retrieve student statistics |

### Attendance

| Method | Endpoint | Description |
|---|---|---|
| GET | `/attendance?date=YYYY-MM-DD` | Retrieve daily attendance roster |
| POST | `/attendance` | Submit attendance records |

**Supported attendance statuses:**

```text
present
absent
late
leave
```

### Fee Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/fees` | Retrieve fee records and summary |
| POST | `/fees` | Assign a fee |
| POST | `/fees/:id/payments` | Record a payment |

### Teachers

| Method | Endpoint | Description |
|---|---|---|
| GET | `/teachers` | Retrieve teacher records |
| POST | `/teachers` | Create a teacher account |
| PATCH | `/teachers/:id/status` | Update teacher account status |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/overview?from=YYYY-MM-DD&to=YYYY-MM-DD` | Retrieve institutional reports |

### Health Check

```http
GET /api/health
```

Used to verify API availability and backend connectivity.

---

## Installation & Setup

Follow the instructions below to run Insteva locally.

### Prerequisites

Install the following development tools:

- Node.js 22 or compatible supported version.
- npm.
- Git.
- PostgreSQL.
- Visual Studio Code.
- Expo-compatible Android device or emulator.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project:

```bash
cd StudentManagementApp
```

### 2. Install Mobile Dependencies

```bash
npm install
```

### 3. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE insteva_db;
```

Ensure PostgreSQL is running and that your database user has appropriate privileges.

### 4. Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000

DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/insteva_db

JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET

JWT_EXPIRES_IN=1d

CORS_ORIGINS=http://localhost:8081
```

Replace the example values with your local development configuration.

**Security requirement:** Never commit database passwords, JWT secrets or other credentials to GitHub.

### 5. Install Backend Dependencies

Open a terminal:

```bash
cd backend
npm install
```

### 6. Run Database Migrations

```bash
npm run migrate
```

This executes the available SQL migrations and updates the migration history.

### 7. Start the Backend Server

```bash
npm run dev
```

The development API server runs on:

```text
http://localhost:5000
```

Verify the backend:

```text
http://localhost:5000/api/health
```

### 8. Configure Mobile API URL

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_API_URL=http://YOUR_LAPTOP_LAN_IP:5000/api
```

For a physical Android device, use your laptop's current Wi-Fi IPv4 address instead of `localhost`.

Both devices must be connected to the same accessible network.

**Important:** Expo public environment variables are bundled with the application. Never put secrets in `EXPO_PUBLIC_*` variables.

### 9. Start the Mobile Application

Open a second terminal at the project root:

```bash
npx expo start --clear
```

Run the application using:

- Expo Go, where the installed SDK is compatible.
- An Android emulator.
- An appropriate development build.

---

## Development Commands

### Mobile Application

Run the development server:

```bash
npx expo start
```

Clear Metro cache:

```bash
npx expo start --clear
```

Run TypeScript validation:

```bash
npx tsc --noEmit
```

### Backend

Start the development server:

```bash
npm run dev
```

Execute database migrations:

```bash
npm run migrate
```

Validate backend JavaScript syntax:

```bash
node --check src/app.js
```

### Git Workflow

Check modified files:

```bash
git status
```

Stage changes:

```bash
git add .
```

Commit changes:

```bash
git commit -m "feat: implement institute management modules"
```

Push to GitHub:

```bash
git push origin main
```

---

## Authentication & Security

Security is implemented through multiple layers of application and API protection.

### JWT Authentication

The backend issues signed JSON Web Tokens after successful authentication.

Protected requests include an authorization header:

```http
Authorization: Bearer <ACCESS_TOKEN>
```

### Password Security

Passwords are hashed using bcryptjs before being persisted in the database.

Plain-text passwords are not stored as user credentials.

### Secure Token Persistence

The mobile application uses Expo SecureStore for native token persistence and AsyncStorage for the web platform.

### Role-Based Access Control

The backend uses middleware to verify the authenticated user's roles before allowing access to protected administrative operations.

### Request Validation

Zod schemas validate incoming registration, authentication and module-specific request payloads.

### Additional Security Controls

- Helmet security middleware.
- Configurable CORS policy.
- Authentication rate limiting.
- Parameterized SQL queries.
- Institute-scoped database operations.
- Server-side input validation.
- Centralized error handling.

---

## Build Android APK

Insteva is developed as an Expo-based Android application.

For a distributable APK, configure an EAS build profile with Android `buildType` set to `apk`.

Install and configure EAS CLI:

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Start the APK build using a configured preview profile:

```bash
eas build --platform android --profile preview
```

A corresponding `eas.json` preview profile can look like:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

The resulting build can be installed on compatible Android devices.

---

## Troubleshooting

### Backend Connection Failed

Check whether the backend is running:

```bash
npm run dev
```

Verify:

```text
http://localhost:5000/api/health
```

For a physical mobile device, check the current laptop LAN IP and ensure the Windows Firewall permits inbound connections on the backend port.

### Authentication Failed

Verify:

- Institute slug.
- Email address.
- Password.
- Backend JWT configuration.
- Token persistence and session restoration.

### Database Connection Failed

Verify:

- PostgreSQL service status.
- Database existence.
- Database credentials.
- `DATABASE_URL` configuration.

### Port Already in Use

If the backend reports `EADDRINUSE`, check whether another process is already listening on port `5000` before starting another instance.

### TypeScript Compilation Errors

Run:

```bash
npx tsc --noEmit
```

Resolve the reported source errors before generating a new build.

---

## Engineering Highlights

The project demonstrates practical full-stack engineering concepts:

- Mobile application development using React Native.
- Type-safe development with TypeScript.
- REST API design and integration.
- Authentication and authorization middleware.
- Relational database modeling.
- SQL transactions and integrity constraints.
- Multi-tenant application design.
- Secure credential and token handling.
- Modular backend architecture.
- Version-controlled database migrations.
- API-driven dashboard analytics.
- Cross-platform application development.

---

## Future Enhancements

Potential areas for future development include:

- Push notifications for attendance and fee reminders.
- Teacher-specific attendance workflows.
- Student and parent portals.
- PDF report generation.
- Advanced analytics and visual dashboards.
- Payment gateway integration.
- Document and profile image uploads.
- Automated testing and CI/CD pipelines.
- Production deployment and monitoring.

---

## Project Status

**Development Status:** Active Development

Insteva is being developed iteratively, with individual modules, API integration and end-to-end workflows being validated as implementation progresses.

Production deployment should follow complete integration testing, security review and operational configuration.

---

## Author

**Maharshi Patel**

B.Tech Student | Full-Stack Developer | Software Developer

GitHub: [Maharshi Patel](https://github.com/maharshijpatelcg-work)

LinkedIn: [Connect on LinkedIn](https://www.linkedin.com/in/maharshi-patel-1b08b0395/)

---

<p align="center">
  **INSTЕVA**
  
  *Smarter Institutions. Better Experiences.*
  
  Built with technology, structured engineering and a vision to simplify education management.
</p>
