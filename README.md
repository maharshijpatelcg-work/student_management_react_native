# 💜 INSTЕVA

### SMARTER INSTITUTIONS. BETTER EXPERIENCES.

\<p align="center">
&#x20; \<b>━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\</b>
&#x20; \<br/>
&#x20; \<b> A MODERN INSTITUTE MANAGEMENT PLATFORM \</b>
&#x20; \<br/>
&#x20; \<b>━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\</b>
\</p>

\<p align="center">
&#x20; \<b>FULL-STACK MOBILE APPLICATION\</b>
&#x20; \<br/>
&#x20; ⚡ React Native \&nbsp; | \&nbsp; Expo SDK 58 \&nbsp; | \&nbsp; TypeScript
&#x20; \<br/>
&#x20; 🛠️ Node.js \&nbsp; | \&nbsp; Express.js \&nbsp; | \&nbsp; PostgreSQL
\</p>

\<p align="center">
&#x20; \<b>PROJECT STATUS:\</b> ACTIVE DEVELOPMENT
&#x20; \<br/>
&#x20; \<b>ARCHITECTURE:\</b> CLIENT–SERVER
&#x20; \<br/>
&#x20; \<b>PLATFORM:\</b> ANDROID
\</p>

---

## ✦ 01. ABOUT THE PROJECT

**Insteva** is a modern, full-stack institute management application engineered to simplify academic administration and institutional operations.

Designed around a centralized digital workspace, Insteva brings student administration, teacher management, attendance tracking, fee records and institutional analytics together in one connected platform.

The application combines a React Native mobile frontend, a RESTful Node.js backend and a PostgreSQL relational database to deliver a structured, maintainable and extensible software solution.

> **One Platform. Connected Workflows. Smarter Institutions.**

### Project Vision

To simplify educational administration through technology, automation and centralized information management.

### Core Objectives

- Digitize institutional administration.
- Centralize student and teacher information.
- Simplify daily attendance operations.
- Maintain structured financial records.
- Provide data-driven institutional insights.
- Implement secure authentication and authorization.
- Build a scalable foundation for future enhancements.

---

## ✦ 02. CORE FEATURES

| Module            | Capabilities                                                          |
| :---------------- | :-------------------------------------------------------------------- |
| 🔐 Authentication | Institute registration, login, JWT authentication and secure sessions |
| 🎓 Students       | Complete student CRUD operations and status management                |
| 👨‍🏫 Teachers    | Teacher account creation and activation management                    |
| 📅 Attendance     | Daily attendance with Present, Absent, Late and Leave statuses        |
| 💳 Fees           | Fee assignments, payment recording and outstanding balance tracking   |
| 📊 Reports        | Student, attendance and financial analytics                           |
| 🏠 Dashboard      | Centralized institutional statistics and navigation                   |
| 🏢 Multi-Tenant   | Institute-scoped records and application-level data isolation         |

### 01 / Dashboard

A centralized operational overview providing quick access to institutional information.

- Total student statistics.
- Active and inactive student metrics.
- Quick navigation to management modules.
- API-driven data retrieval.
- Institute-level overview.

### 02 / Student Management

A structured student administration module implementing CRUD functionality.

- Create student records.
- Retrieve student information.
- Update existing records.
- Delete student records.
- Manage active and inactive students.
- Retrieve student statistics.

### 03 / Attendance Management

A date-oriented attendance workflow for daily academic operations.

- Retrieve the daily student roster.
- Mark Present, Absent, Late or Leave.
- Maintain date-specific attendance.
- Update existing attendance entries.
- Retrieve daily attendance summaries.

### 04 / Fee Management

A centralized fee administration and payment-recording module.

- Assign fees to students.
- Retrieve fee records.
- Record individual payments.
- Track paid amounts.
- Calculate outstanding balances.
- Prevent overpayment through backend validation.

*Payment records are currently maintained internally. Live payment gateway processing is not included.*

### 05 / Teacher Management

An administrative workspace for managing teacher accounts.

- Create teacher accounts.
- Retrieve teacher records.
- Assign teacher roles.
- Activate or deactivate accounts.
- Apply role-based administrative restrictions.

### 06 / Reports & Analytics

A reporting module powered by PostgreSQL aggregation queries.

- Student statistics.
- Attendance summaries.
- Fee collection summaries.
- Outstanding fee calculations.
- Date-range filtering.
- Daily attendance trends.

---

## ✦ 03. TECHNOLOGY STACK

\<p align="center">
&#x20; \<b>FRONTEND\</b>
&#x20; \<br/>
&#x20; React Native · Expo SDK 58 · Expo Router · TypeScript
\</p>

\<p align="center">
&#x20; \<b>BACKEND\</b>
&#x20; \<br/>
&#x20; Node.js · Express.js 5 · RESTful APIs
\</p>

\<p align="center">
&#x20; \<b>DATABASE\</b>
&#x20; \<br/>
&#x20; PostgreSQL · node-postgres (pg) · SQL Migrations
\</p>

\<p align="center">
&#x20; \<b>SECURITY & VALIDATION\</b>
&#x20; \<br/>
&#x20; JWT · bcryptjs · Zod · Helmet · CORS
\</p>

| Layer                | Technology                |
| :------------------- | :------------------------ |
| Mobile Framework     | React Native              |
| Development Platform | Expo SDK 58               |
| Navigation           | Expo Router               |
| Programming Language | TypeScript                |
| State Management     | React Hooks & Context API |
| Native Token Storage | Expo SecureStore          |
| Web Storage          | AsyncStorage              |
| Runtime              | Node.js                   |
| Backend Framework    | Express.js 5              |
| API Architecture     | RESTful APIs              |
| Database             | PostgreSQL                |
| Database Driver      | node-postgres             |
| Authentication       | JSON Web Token            |
| Password Hashing     | bcryptjs                  |
| Request Validation   | Zod                       |
| Security Middleware  | Helmet, CORS              |
| API Rate Limiting    | express-rate-limit        |
| Logging              | Morgan                    |

---

## ✦ 04. SYSTEM ARCHITECTURE

Insteva follows a layered client-server architecture with modular backend components and institute-scoped data access.

```mermaid
flowchart TB
    A["📱 React Native Mobile App"]
    B["Expo Router + Screens"]
    C["Auth Context + API Services"]
    D["HTTP / JSON REST API"]
    E["Express.js API Server"]

    F["Authentication Middleware"]
    G["Authorization Middleware"]

    H["Student Management"]
    I["Attendance Management"]
    J["Fee Management"]
    K["Teacher Management"]
    L["Reports & Analytics"]

    M[("PostgreSQL Database")]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    G --> I
    G --> J
    G --> K
    G --> L

    H --> M
    I --> M
    J --> M
    K --> M
    L --> M
```

### Architectural Principles

**Separation of Concerns**

Presentation, API communication, validation and business logic are organized into distinct layers.

**Modular Architecture**

Controllers, routes, middleware and services are organized according to their responsibilities.

**RESTful Design**

Resource-oriented API endpoints use standard HTTP methods and structured JSON responses.

**Multi-Tenant Data Isolation**

Authenticated institute context scopes backend queries to the appropriate institutional records.

**Transactional Integrity**

Critical multi-step database operations use transactions to maintain consistency.

**Schema Evolution**

Versioned SQL migrations manage database changes in a controlled manner.

---

## ✦ 05. PROJECT STRUCTURE

```text
Insteva/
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
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

---

## ✦ 06. DATABASE ARCHITECTURE

PostgreSQL is used as the primary relational data store.

### Core Database Entities

| Table                | Responsibility                            |
| :------------------- | :---------------------------------------- |
| `institutes`         | Institute identity and tenant information |
| `users`              | User authentication and profile data      |
| `roles`              | Application role definitions              |
| `user_roles`         | User-role relationships                   |
| `students`           | Student master records                    |
| `attendance_records` | Daily attendance information              |
| `fee_items`          | Student fee assignments                   |
| `fee_payments`       | Payment records                           |
| `schema_migrations`  | Database migration history                |

### Database Migrations

```text
001_initial_schema
002_attendance
003_fee_management
```

### Data Integrity Practices

- Primary and foreign key constraints.
- Parameterized SQL queries.
- Transaction-based writes.
- Institute-scoped queries.
- Unique constraints where required.
- Version-controlled schema migrations.

---

## ✦ 07. REST API REFERENCE

**Base API Endpoint**

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint         | Description           |
| :----- | :--------------- | :-------------------- |
| POST   | `/auth/register` | Register institute    |
| POST   | `/auth/login`    | Authenticate user     |
| GET    | `/auth/me`       | Retrieve current user |

### Students

| Method | Endpoint          | Description        |
| :----- | :---------------- | :----------------- |
| GET    | `/students`       | List students      |
| POST   | `/students`       | Create student     |
| GET    | `/students/:id`   | Retrieve student   |
| PATCH  | `/students/:id`   | Update student     |
| DELETE | `/students/:id`   | Delete student     |
| GET    | `/students/stats` | Student statistics |

### Attendance

| Method | Endpoint                      | Description               |
| :----- | :---------------------------- | :------------------------ |
| GET    | `/attendance?date=YYYY-MM-DD` | Daily attendance roster   |
| POST   | `/attendance`                 | Submit attendance records |

### Fees

| Method | Endpoint             | Description          |
| :----- | :------------------- | :------------------- |
| GET    | `/fees`              | Retrieve fee records |
| POST   | `/fees`              | Assign fee           |
| POST   | `/fees/:id/payments` | Record payment       |

### Teachers

| Method | Endpoint               | Description           |
| :----- | :--------------------- | :-------------------- |
| GET    | `/teachers`            | Retrieve teachers     |
| POST   | `/teachers`            | Create teacher        |
| PATCH  | `/teachers/:id/status` | Update teacher status |

### Reports

| Method | Endpoint                                          | Description             |
| :----- | :------------------------------------------------ | :---------------------- |
| GET    | `/reports/overview?from=YYYY-MM-DD&to=YYYY-MM-DD` | Institutional analytics |

### Health Check

```http
GET /api/health
```

---

## ✦ 08. GETTING STARTED

### Prerequisites

Install the following development tools:

- Node.js 22 or compatible supported version.
- npm.
- PostgreSQL.
- Git.
- Visual Studio Code.
- Android emulator or compatible Android device.

### Step 1 — Clone the Repository

Clone the repository using GitHub's Clone option, then open the project directory in your terminal.

```bash
cd StudentManagementApp
```

### Step 2 — Install Mobile Dependencies

```bash
npm install
```

### Step 3 — Create PostgreSQL Database

```sql
CREATE DATABASE insteva_db;
```

### Step 4 — Configure Backend Environment

Create `backend/.env`:

```env
PORT=5000

DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/insteva_db

JWT_SECRET=YOUR_LONG_RANDOM_SECRET
JWT_EXPIRES_IN=1d

CORS_ORIGINS=http://localhost:8081
```

Replace the sample credentials with your local configuration.

### Step 5 — Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 6 — Execute Database Migrations

```bash
npm run migrate
```

### Step 7 — Start Backend Server

```bash
npm run dev
```

Backend development server:

```text
http://localhost:5000
```

### Step 8 — Configure Mobile API URL

Create the project-root `.env` file:

```env
EXPO_PUBLIC_API_URL=http://YOUR_LAPTOP_LAN_IP:5000/api
```

For a physical Android device, use the laptop's current LAN IPv4 address instead of `localhost`.

### Step 9 — Start Expo

Open a second terminal in the project root:

```bash
npx expo start --clear
```

---

## ✦ 09. DEVELOPMENT TOOLKIT

\<details> \<summary>\<b>📱 MOBILE APPLICATION COMMANDS\</b>\</summary>

```bash
# Start Expo development server
npx expo start

# Clear Metro cache
npx expo start --clear

# Run TypeScript validation
npx tsc --noEmit

# Install dependencies
npm install
```

\</details>

\<details> \<summary>\<b>⚙️ BACKEND COMMANDS\</b>\</summary>

```bash
# Start development server
npm run dev

# Execute database migrations
npm run migrate

# Validate application entry point
node --check src/app.js

# Install backend dependencies
npm install
```

\</details>

\<details> \<summary>\<b>🔀 GIT WORKFLOW\</b>\</summary>

```bash
# Inspect working tree
git status

# Stage changes
git add .

# Commit changes
git commit -m "feat: implement institute management modules"

# Pull latest changes
git pull origin main

# Push changes
git push origin main
```

\</details>

---

## ✦ 10. AUTHENTICATION & SECURITY

Insteva implements a layered security approach.

| Security Layer           | Implementation                       |
| :----------------------- | :----------------------------------- |
| Authentication           | JWT access tokens                    |
| Password Security        | bcryptjs hashing                     |
| Native Token Persistence | Expo SecureStore                     |
| Web Token Persistence    | AsyncStorage                         |
| Authorization            | Role-based middleware                |
| Request Validation       | Zod schemas                          |
| HTTP Security Headers    | Helmet                               |
| API Rate Limiting        | express-rate-limit                   |
| Database Safety          | Parameterized queries                |
| Tenant Isolation         | Institute-scoped application queries |

### Protected API Requests

```http
Authorization: Bearer <ACCESS_TOKEN>
```

### Security Practices

- Passwords are hashed before database persistence.
- JWT tokens are signed and verified by the backend.
- Protected endpoints require valid authentication.
- Authorization middleware checks assigned roles.
- Request payloads are validated server-side.
- Sensitive configuration remains in environment files.
- Database operations use parameterized queries.

---

## ✦ 11. ANDROID APK BUILD

Insteva uses Expo Application Services for Android builds.

### Install EAS CLI

```bash
npm install -g eas-cli
```

### Authenticate

```bash
eas login
```

### Configure Build System

```bash
eas build:configure
```

### Configure `eas.json`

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

### Generate Android APK

```bash
eas build --platform android --profile preview
```

The configured preview profile produces an APK suitable for internal distribution and installation on compatible Android devices.

---

## ✦ 12. ENGINEERING HIGHLIGHTS

This project demonstrates practical implementation of:

- Full-stack mobile application development.
- Type-safe programming with TypeScript.
- RESTful backend engineering.
- JWT authentication and authorization.
- Relational database design.
- SQL transactions and data integrity.
- Multi-tenant application design.
- Modular Express.js architecture.
- API integration and error handling.
- Version-controlled database migrations.
- Institute-level reporting and analytics.
- Cross-platform mobile development.

---

## ✦ 13. DEVELOPMENT ROADMAP

Potential future enhancements:

- [ ] Push notifications and reminders.
- [ ] Student and parent portals.
- [ ] Advanced teacher-specific workflows.
- [ ] PDF report generation.
- [ ] Live payment gateway integration.
- [ ] Profile image and document uploads.
- [ ] Automated testing and CI/CD pipelines.
- [ ] Production monitoring and deployment.

---

## ✦ 14. PROJECT INFORMATION

| Attribute    | Details                            |
| :----------- | :--------------------------------- |
| Project Name | Insteva                            |
| Category     | Full-Stack Mobile Application      |
| Frontend     | React Native + Expo + TypeScript   |
| Backend      | Node.js + Express.js               |
| Database     | PostgreSQL                         |
| Architecture | Layered Client-Server Architecture |
| Platform     | Android                            |
| Status       | Active Development                 |

---

## ✦ 15. AUTHOR

\<p align="center">
&#x20; \<b>MAHARSHI PATEL\</b>
&#x20; \<br/>
&#x20; Full-Stack Developer
&#x20; \<br/>
&#x20; React Native Developer
&#x20; \<br/>
&#x20; Software Engineering Enthusiast
\</p>

---

\<p align="center">
&#x20; \<b>━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\</b>
&#x20; \<br/>
&#x20; \<b>💜 I N S T E V A 💜\</b>
&#x20; \<br/>
&#x20; \<i>Smarter Institutions. Better Experiences.\</i>
&#x20; \<br/>
&#x20; \<b>━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\</b>
&#x20; \<br/>
&#x20; \<br/>
&#x20; Built with passion. Engineered with purpose.
\</p>
