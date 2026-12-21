# ERMS PATIENT FOLLOW-UP SYSTEM

**Hospital Patient Follow-Up and Care Coordination System**

[![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://www.java.com)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com)

Erms patient follow-up system is a full-stack hospital operations system for patient registration, clinical visits, appointments, laboratory workflows, medication history, follow-up management, billing records, reporting, notifications, and administrative accountability.

The repository is organized as a Next.js frontend and a modular Spring Boot REST API backed by MySQL. The backend remains the authority for authentication, role enforcement, validation, persistence, and auditability.

> **Repository status:** This is a development and portfolio implementation, not a certified EMR or medical decision-support system. Do not use real patient data until clinical governance, privacy obligations, security controls, tested backups, and restore procedures have been independently approved.

---

## Contents

- [Feature overview](#feature-overview)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Local setup](#local-setup)
- [Authentication and roles](#authentication-and-roles)
- [Quality and verification](#quality-and-verification)
- [Configuration](#configuration)
- [API overview](#api-overview)
- [Security and data handling](#security-and-data-handling)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)

---

## Feature overview

### Patient operations
- Register, search, update, activate, deactivate, and mark patients as deceased
- Record complete demographic, contact, emergency, allergy, and blood-group information
- Generate hospital patient numbers
- Click a patient record to review or edit its details

### Clinical workflows
- Record patient visits and clinical encounters
- Capture diagnosis, treatment, notes, and follow-up requirements
- Schedule appointments and manage appointment statuses
- Create, reschedule, complete, miss, cancel, and review follow-ups
- Create and manage laboratory orders, results, and clinician review
- Maintain medication reconciliation/history records

### Operational management
- Database-backed dashboard metrics
- Monthly follow-up reporting with outcome analysis
- Manual whole-UGX charge and payment records
- Feature-gated patient document storage
- Optional email, SMS, and WhatsApp notification delivery
- Protected audit log review
- Hospital identity and system settings

## Architecture

```mermaid
flowchart LR
    Browser[Next.js web client] -->|JSON / Bearer JWT| API[Spring Boot REST API]
    API --> Security[Spring Security]
    Security --> Services[Application services]
    Services --> Repositories[Spring Data JPA]
    Repositories --> Database[(MySQL 8)]
    API --> Audit[Audit event persistence]
    Scheduler[Reminder scheduling] --> Services
```

### Boundary of responsibility

- **Frontend:** route composition, role-aware navigation, forms, loading states, validation feedback, and presentation.
- **Backend:** authentication, authorization, business validation, persistence, workflow rules, and audit records.
- **Database:** durable system of record for users, patients, visits, appointments, follow-ups, and operational records.

Frontend permission checks improve usability. They are not a security boundary; Spring Security controls access to backend endpoints.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Java 21, Spring Boot 3.3, Spring MVC |
| Security | Spring Security 6, JWT, BCrypt |
| Persistence | Spring Data JPA, Hibernate |
| Database | MySQL 8 |
| Build | Maven, npm |
| Testing | JUnit, Spring Boot Test, Spring Security Test |

## Repository structure

```text
.
├── backend/
│   ├── src/main/java/com/example/backend/
│   │   ├── auth/              Authentication and token exchange
│   │   ├── security/          JWT filter and authorization rules
│   │   ├── user/              Accounts and role management
│   │   ├── patient/           Patient records and search
│   │   ├── visit/             Visits and clinical notes
│   │   ├── appointment/       Appointment scheduling
│   │   ├── followup/          Follow-up lifecycle
│   │   ├── laboratory/        Laboratory orders and results
│   │   ├── pharmacy/          Medication reconciliation records
│   │   ├── billing/           Manual charges and payment entries
│   │   ├── document/          Feature-gated patient documents
│   │   ├── notification/      Notification audit and delivery
│   │   ├── dashboard/         Database-backed metrics
│   │   ├── report/            Operational reporting
│   │   ├── audit/             Audit event persistence
│   │   └── settings/          Persistent hospital configuration
│   ├── src/main/resources/    Spring configuration
│   └── pom.xml
├── client/
│   ├── app/                   Next.js routes
│   ├── components/            Feature and shared UI components
│   ├── lib/                   API client, session, and domain types
│   └── package.json
└── README.md
```

## Prerequisites

- Java 21 JDK
- Maven 3.9+
- Node.js 20+
- npm
- MySQL 8 or a compatible MySQL database
- A local or remote Spring Boot API

## Local setup

### 1. Create the database

Create a database without resetting or dropping existing data:

```sql
CREATE DATABASE hospital_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Configure the backend

Review `backend/src/main/resources/application.properties` and set local database credentials and a strong JWT secret. Do not commit deployment secrets.

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hospital_db
spring.datasource.username=root
spring.datasource.password=<database-password>
app.jwt.secret=<long-random-secret-of-at-least-32-characters>
```

Start the API:

```powershell
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-21.0.12.1"
mvn spring-boot:run
```

The backend default is:

```text
http://localhost:8080/api
```

### 3. Configure and start the frontend

```powershell
cd client
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

`.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

If port `3000` is occupied, Next.js may select another port. Use the URL printed in the terminal.

## Authentication and roles

The system provides four built-in role concepts:

| Role | Intended responsibilities |
|---|---|
| `ADMIN` | System administration, users, settings, and full operational access |
| `DOCTOR` | Patients, visits, clinical notes, and follow-up workflow |
| `NURSE` | Patient and follow-up review and care coordination |
| `RECEPTIONIST` | Patient registration and scheduling-related records |

Create users through the registration or managed-user API according to the security policy configured by the deployment. Passwords must be stored as BCrypt hashes and must not be committed in source or documentation.

## API overview

The API is rooted at `/api`.

Primary endpoint groups include:

| Area | Base path |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Patients | `/api/patients` |
| Visits | `/api/visits` |
| Follow-ups | `/api/followups` |
| Appointments | `/api/appointments` |
| Laboratory | `/api/laboratory` |
| Medication history | `/api/pharmacy` |
| Billing | `/api/billing` |
| Documents | `/api/documents` |
| Reports | `/api/reports` |
| Audit logs | `/api/audit-logs` |
| System settings | `/api/system/settings` |

Patient search supports pagination:

```text
GET /api/patients/search?keyword=<text>&page=0&size=25
```

Protected requests use:

```http
Authorization: Bearer <access-token>
```

## Quality and verification

Frontend:

```powershell
cd client
npm run lint
npx tsc --noEmit
npm run build
```

Backend:

```powershell
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-21.0.12.1"
mvn test
mvn package
```

A senior-level release check should also include API integration tests, role-based authorization tests, database migration checks, backup restoration, and browser-level workflow testing.

## Configuration

Configuration is controlled through `application.properties` or deployment environment variables.

Sensitive values include:

- `spring.datasource.password`
- `app.jwt.secret`
- SMTP credentials
- Twilio account credentials
- Document storage credentials
- Any future external integration secrets

Hibernate currently uses the development-oriented schema update setting. Production deployments should use reviewed, additive migrations and `ddl-auto=validate` rather than allowing startup to modify a production schema.

## Security and data handling

- JWT authentication and Spring Security authorization
- BCrypt password hashing
- Stateless API sessions
- CORS configuration for approved frontend origins
- Server-side role checks on protected operations
- Input validation and JPA parameterized queries
- Audit event persistence for important actions
- External notifications disabled unless explicitly configured
- Document storage disabled or feature-gated until approved storage controls exist

No real patient records, database passwords, JWT secrets, email credentials, or provider credentials should be committed to Git.

## Known limitations

- No production-tested database migration framework is included yet
- No encrypted, off-site, tested backup and restore workflow is included
- Document storage does not imply malware scanning or production-grade encryption
- Medication history is reconciliation data, not a prescribing or dispensing module
- Billing records are manual and do not process payments or statutory invoicing
- Notification delivery depends on provider configuration and approval
- No clinical decision support or diagnosis validation is provided
- Production deployment, privacy review, clinical sign-off, monitoring, and recovery objectives remain separate release gates

## Contributing

1. Create a feature branch.
2. Keep API changes and frontend type contracts synchronized.
3. Add focused unit or integration tests for mutations and authorization.
4. Run frontend lint/build and backend Maven checks before opening a pull request.
5. Do not include test patient data or secrets in commits.

## License

License terms should be added before commercial or public distribution. The absence of an explicit license must not be interpreted as permission to reuse or redistribute the project.
