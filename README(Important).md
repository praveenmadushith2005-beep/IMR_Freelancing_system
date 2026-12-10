# NeuralHire V2
### AI Projects & Services Freelancing Platform

![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-43853D?style=flat-square)
![Database](https://img.shields.io/badge/Database-MySQL%20%2F%20MariaDB-4479A1?style=flat-square)
![Environment](https://img.shields.io/badge/Environment-Local%20Academic%20Demo-84CC16?style=flat-square)

**PUSL2019 — Information Management & Retrieval | Group Coursework | 2026/2027**

NeuralHire V2 is a database-driven web application that connects clients and organizations with freelancers offering AI-related services. It supports the project lifecycle from publication and proposal submission to assignment, completion, simulated payment and feedback. Administrators can manage platform records and monitor activity.

> **For lecturers and evaluators:** Follow the local installation guide below to run the complete application on your computer. No paid hosting, payment gateway or external AI API is required. GitHub stores the source code; it does not run the application servers.

## Contents

- [System overview](#system-overview)
- [Prerequisites](#prerequisites)
- [Installation and local hosting](#installation-and-local-hosting)
- [Demo login accounts](#demo-login-accounts)
- [End-to-end evaluation guide](#end-to-end-evaluation-guide)
- [API reference](#api-reference)
- [Testing and troubleshooting](#testing-and-troubleshooting)
- [Limitations and security](#limitations-and-security)

## System overview

| Layer | Technologies | Responsibility |
| --- | --- | --- |
| Frontend | React, Vite, React Router, CSS, Lucide React | Public pages and role-based dashboards |
| Backend | Node.js, Express.js, CORS, dotenv | REST APIs, validation and business logic |
| Database | MySQL/MariaDB, mysql2 | Relational storage, parameterized queries and connection pooling |
| Authentication | JSON Web Tokens (JWT), bcryptjs | Password hashing, session verification and role restrictions |
| Local tools | XAMPP, phpMyAdmin, VS Code | Development, database administration and testing |

```mermaid
flowchart TD
    U[Client / Freelancer / Administrator] --> F[React + Vite : 5173]
    F <-->|HTTP / JSON REST API| B[Node.js + Express : 5000]
    B --> A[Authentication / Authorization / Business Logic]
    A <-->|mysql2 / SQL| D[(MySQL or MariaDB : 3306)]
```

### Role-based features

| Client | Freelancer | Administrator |
| --- | --- | --- |
| Register and manage profile | Register and manage profile | View platform statistics |
| Post and edit eligible projects | Manage skills and services | Approve freelancer accounts |
| Review and accept/reject proposals | Browse projects and submit/withdraw proposals | Edit client details and manage AI skills |
| View and complete assignments | View assigned projects | Monitor services, projects, proposals and assignments |
| Record simulated payments and submit reviews | View payment history and submit reviews | View payment, review and reporting data |

### Project layout

The setup commands assume the following project layout. If the repository contains an additional enclosing folder, enter it first; use the folder containing the frontend `package.json` and the nested `neuralhire-backend` directory.

```text
IMR_Freelancing_system/
├── Database/
│   ├── schema.sql
│   ├── data.sql
│   └── advanced.sql              # If included in the final verified SQL submission
├── neuralhire-v2/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── neuralhire-backend/
│       ├── config/db.js
│       ├── middleware/
│       ├── routes/
│       ├── scripts/
│       ├── server.js
│       ├── package.json
│       ├── package-lock.json
│       └── .env.example
└── README.md
```

## Prerequisites

Install the following software before starting:

- [Node.js](https://nodejs.org/) — use Node.js 22.12 or newer in a supported LTS release (the reviewed Vite dependency requires Node 20.19+ or 22.12+).
- [XAMPP](https://www.apachefriends.org/) — local Apache and MySQL/MariaDB services, including phpMyAdmin.
- [Git](https://git-scm.com/) — optional if downloading the repository ZIP instead.
- [Visual Studio Code](https://code.visualstudio.com/) — recommended editor.

The commands below are written for **Windows PowerShell**. On macOS/Linux, use `npm` instead of `npm.cmd`, use your equivalent local database installation, and create `.env` files manually or with `cp`.

## Installation and local hosting

### 1. Download the project

Clone the repository:

```powershell
git clone https://github.com/praveenmadushith2005-beep/IMR_Freelancing_system.git
cd IMR_Freelancing_system
```

Alternatively, open the repository on GitHub and choose **Code → Download ZIP**. Extract the ZIP and open the extracted project folder in VS Code.

### 2. Start the database server

1. Open XAMPP Control Panel.
2. Start **Apache** and **MySQL**.
3. Open [phpMyAdmin](http://localhost/phpmyadmin/).
4. Confirm that the local MySQL/MariaDB service is running on port `3306` (or note the configured port).

### 3. Import the database

For a **fresh local evaluation database only**, import the SQL files in this order using phpMyAdmin's **Import** tab:

| Order | File | Purpose |
| --- | --- | --- |
| 1 | `Database/schema.sql` | Creates the database and tables with constraints |
| 2 | `Database/data.sql` | Inserts sample records |
| 3 | `Database/advanced.sql` (if supplied) | Installs the group's final, tested advanced SQL objects |

The schema creates `ai_freelancing_platform`. After importing the schema, select that database before importing the sample data and any final advanced SQL file. If the submitted SQL filenames differ, use the corresponding schema, sample data and verified advanced SQL scripts in the repository.

Only import the final compatibility-tested advanced SQL script. If advanced SQL is delivered separately or its compatibility is not confirmed, keep the application setup separate until that script has been reviewed. Do not silently treat unverified SQL objects as tested.

> **Important:** Do not reimport schema or sample data into an existing working database. Back it up first. These instructions assume an empty local database.

Verify the base database:

```sql
USE ai_freelancing_platform;
SHOW TABLES;
```

The original schema contains 12 tables: `ADMIN`, `CLIENT`, `FREELANCER`, `AI_SKILL`, `AI_SERVICE`, `FREELANCER_SKILL`, `PROJECT`, `PROJECT_REQUIREMENT`, `PROPOSAL`, `PROJECT_ASSIGNMENT`, `PAYMENT`, and `REVIEW`.

### 4. Configure and install the backend

From the repository root, open a PowerShell terminal:

```powershell
cd neuralhire-v2/neuralhire-backend
npm.cmd ci
```

Create a local file named `.env` in `neuralhire-backend`. If `.env.example` exists, copy it only if `.env` does not already exist:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

The local `.env` file should contain:

```dotenv
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=ai_freelancing_platform
JWT_SECRET=REPLACE_WITH_A_UNIQUE_RANDOM_SECRET
```

The blank database password above is the standard example for a local XAMPP configuration; use the actual password if your MySQL installation requires one. Generate a fresh JWT secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Replace `REPLACE_WITH_A_UNIQUE_RANDOM_SECRET` in the local `.env` with that generated value. Never commit the actual `.env` file or the secret to GitHub.

If a package lock file is genuinely absent, use `npm.cmd install` instead of `npm.cmd ci` in that directory.

### 5. Initialize the demo login accounts

Before starting the application, follow **one** of the two options in [Demo login accounts](#demo-login-accounts). A fresh seed database uses `DEMO_ONLY` password placeholders and cannot authenticate those accounts until passwords have been initialized.

### 6. Start the backend server

Keep the terminal in `neuralhire-v2/neuralhire-backend` and run:

```powershell
node server.js
```

Expected startup message:

```text
Server running on port 5000
```

Open [Backend health check](http://localhost:5000/api/health). The expected JSON includes `"server": "Running"` and `"database": "Connected"`, together with the current service count.

Leave the backend terminal running.

### 7. Configure and start the frontend

Open a **second terminal** in the frontend `neuralhire-v2` directory (the parent of `neuralhire-backend`). From the repository root:

```powershell
cd neuralhire-v2
npm.cmd ci
```

Create a frontend `.env` file (or copy `.env.example` when present) containing:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Run the frontend:

```powershell
npm.cmd run dev -- --strictPort
```

Open **[http://localhost:5173/](http://localhost:5173/)** in a web browser. Keep both server terminals running and keep XAMPP MySQL running.

| Service | Local address |
| --- | --- |
| Website | http://localhost:5173/ |
| Marketplace | http://localhost:5173/marketplace |
| Login | http://localhost:5173/login |
| Backend health | http://localhost:5000/api/health |
| Database administration | http://localhost/phpmyadmin/ |

Use `localhost:5173` exactly for the frontend because the reviewed Express configuration permits this origin through CORS. Do not substitute a different frontend port without updating that configuration.

## Demo login accounts

### Option A — Fixed credentials for a fresh, local evaluation database

The following **new demo-only credentials** are provided for convenient, reproducible marking. They are not existing private account passwords and will work only after the initialization SQL below succeeds. Use them only on an isolated local sample database; never on a public deployment or on real user accounts.

| Account type | Email | Password | Dashboard |
| --- | --- | --- | --- |
| Administrator | `admin1@example.com` | `NH-Admin-Local-2026!` | [Admin](http://localhost:5173/demo/admin) |
| Client | `client2@example.com` | `NH-Client-Local-2026!` | [Client](http://localhost:5173/demo/client) |
| Freelancer | `kamal@example.com` | `NH-Freelancer-Local-2026!` | [Freelancer](http://localhost:5173/demo/freelancer) |

In phpMyAdmin, select the freshly imported `ai_freelancing_platform` database, open the **SQL** tab and execute the following statements. They install bcrypt password hashes only for the three known sample accounts whose password is still `DEMO_ONLY`. They do not alter initialized passwords or other accounts.

```sql
USE ai_freelancing_platform;

UPDATE ADMIN
SET Password = '$2y$12$zYpKblxcxz1iqQdmDmuSteCQx5UoiW7fMLMX//IPFWDD2tp2alfb2'
WHERE Admin_ID = 1 AND Email = 'admin1@example.com'
  AND Password = 'DEMO_ONLY';

UPDATE CLIENT
SET Password = '$2y$12$dV311sEj0H/zyz.N0MhwKeGrgW0/E8r.P7/Qqbn2Pt.JW4vEEgSHa'
WHERE Client_ID = 2 AND Email = 'client2@example.com'
  AND Password = 'DEMO_ONLY';

UPDATE FREELANCER
SET Password = '$2y$12$B63by4Q3/cO6wSPHAYdpuuRcOxtr4oJggTjkKjdFyzLxNpQ63mVey'
WHERE Freelancer_ID = 1 AND Email = 'kamal@example.com'
  AND Password = 'DEMO_ONLY';
```

On an untouched copy of the reviewed seed data, each UPDATE should affect one row. The freelancer is already marked `Approved` in that seed. If an UPDATE affects zero rows, do not reset an unknown or existing account; check whether the sample account was already initialized or whether the final seed file differs.

### Option B — Random passwords using the existing setup script

For a fresh local database, instead of Option A, run the existing script from the backend directory after creating `.env` and installing dependencies:

```powershell
node scripts/seedPasswords.js
```

The script generates a different random password for each of the same three seed emails and stores the bcrypt hashes. Save the displayed passwords privately and use those generated values, not the fixed values in Option A. The script initializes `DEMO_ONLY` records only; re-running it will not recover passwords already generated. Do not execute both options on the same initialized database.

If the final source folder does not contain this script, use Option A for matching fresh seed data, or ask the project team for their verified local demo-account setup.

### Sign in

Open [Login](http://localhost:5173/login), select the matching account type, enter the email and initialized password, then sign in. Logout before switching roles, or use separate browser sessions. Newly registered freelancers require approval from an administrator before signing in.

## End-to-end evaluation guide

Use a new test project so the demonstration does not depend on existing seed project deadlines or previous proposals.

### 1. Client — publish a project

Sign in as Client and open [Post Project](http://localhost:5173/demo/client/post).

| Field | Suggested test input |
| --- | --- |
| Project title | Lecturer Demo — AI Customer Support Chatbot |
| Description | Develop a chatbot to answer common customer support questions. |
| Budget | 1500 |
| Deadline | A future date (e.g. 30 days from the evaluation date) |
| Required skills | Select available relevant AI skills |
| Requirements | Automated responses and basic intent recognition |

Publish the project and verify it appears in [My Projects](http://localhost:5173/demo/client/projects) with status **Open**. Refresh to verify persistence.

### 2. Freelancer — submit a proposal

Sign in as Freelancer and open [Browse Projects](http://localhost:5173/demo/freelancer/projects). Find the new project, submit a proposal with a bid of `1200`, duration `14` days and a cover letter explaining the approach. Verify [My Proposals](http://localhost:5173/demo/freelancer/proposals) displays **Pending**.

### 3. Client — accept the proposal and complete the assignment

Return to the same client account and refresh [Received Proposals](http://localhost:5173/demo/client/proposals). Accept the new proposal. Verify it becomes **Accepted**, a new assignment appears in [Client Assignments](http://localhost:5173/demo/client/assignments), and the project moves to **In Progress**. Verify the freelancer can see the corresponding assignment in [Assigned Projects](http://localhost:5173/demo/freelancer/assignments). As the client, mark the assignment completed and verify both workspaces reflect **Completed**.

To test rejection separately, create a second project and submit a new proposal. Reject it instead of accepting it; the proposal should become **Rejected**, and no assignment should be created from that proposal.

### 4. Payment and reviews

As the client, open [Payments](http://localhost:5173/demo/client/payments) and record the simulated payment for the completed assignment. The outstanding amount should equal the accepted bid minus previously completed payments. Confirm the record appears in [Freelancer Payment History](http://localhost:5173/demo/freelancer/payments).

Open the [Client Reviews](http://localhost:5173/demo/client/reviews) and [Freelancer Reviews](http://localhost:5173/demo/freelancer/reviews) pages to submit feedback for the completed assignment. Verify the reviews persist after refreshing and are visible to the other participant.

**No real funds are transferred.** Payment status `Completed` represents a coursework simulation.

### 5. Administrator — monitor the platform

Sign in as Administrator. Open the [Admin Overview](http://localhost:5173/demo/admin) and verify that the project, proposal, assignment, payment and review records created above appear in the relevant admin pages. Open [Admin Reports](http://localhost:5173/demo/admin/reports) to inspect the database-driven statistics. To test skill management, create, edit and delete a new unused test skill. To test approval, register a separate freelancer and approve the account using the Admin Freelancers page.

### 6. Verify database persistence

In phpMyAdmin, select `ai_freelancing_platform` and run the following read-only queries to inspect the latest records:

```sql
SELECT Project_ID, Title, Status FROM PROJECT ORDER BY Project_ID DESC LIMIT 5;
SELECT Proposal_ID, Project_ID, Freelancer_ID, Proposal_Status FROM PROPOSAL ORDER BY Proposal_ID DESC LIMIT 5;
SELECT Assignment_ID, Project_ID, Freelancer_ID, Assignment_Status FROM PROJECT_ASSIGNMENT ORDER BY Assignment_ID DESC LIMIT 5;
SELECT Payment_ID, Assignment_ID, Amount, Payment_Status FROM PAYMENT ORDER BY Payment_ID DESC LIMIT 5;
SELECT Review_ID, Assignment_ID, Reviewer_Type, Rating FROM REVIEW ORDER BY Review_ID DESC LIMIT 5;
```

These queries avoid password and private contact fields.

## API reference

Base URL: `http://localhost:5000/api`. Protected requests require the appropriate role and an `Authorization: Bearer <JWT>` header. The table documents the main endpoints from the integration workflow; the submitted route modules are the authoritative reference.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Backend/database health |
| POST | `/auth/register` | Register a client or freelancer |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Verify the current session |
| GET | `/client/projects` | Client project list |
| POST | `/client/projects` | Publish a project |
| PUT | `/client/projects/:id` | Update an eligible project |
| GET | `/freelancer/projects` | Browse available projects |
| GET / POST | `/freelancer/proposals` | List or submit proposals |
| PATCH | `/freelancer/proposals/:id/withdraw` | Withdraw a pending proposal |
| GET | `/client/proposals` | List received proposals |
| PATCH | `/client/proposals/:id/accept` | Accept a proposal and create an assignment |
| PATCH | `/client/proposals/:id/reject` | Reject a proposal |
| GET | `/client/assignments` | Client assignments |
| GET | `/freelancer/assignments` | Freelancer assignments |
| PATCH | `/client/assignments/:id/complete` | Complete an assignment |
| GET / POST | `/client/payments` | View or record simulated payments |
| GET | `/freelancer/payments` | Freelancer payment history |
| GET / POST | `/client/reviews` | View or submit client reviews |
| GET / POST | `/freelancer/reviews` | View or submit freelancer reviews |
| GET | `/admin/workspace` | Admin data and reporting |
| PUT | `/admin/clients/:id` | Update client details |
| POST | `/admin/skills` | Create an AI skill |
| PUT / DELETE | `/admin/skills/:id` | Update or delete an eligible AI skill |

## Testing and troubleshooting

### Suggested acceptance checks

The following are expected outcomes to verify during evaluation, not an independently certified test report.

| Test | Expected outcome |
| --- | --- |
| Correct credentials for each role | Corresponding dashboard opens |
| Incorrect password | Login rejected |
| Protected API without a token | HTTP 401 |
| Protected API with an unauthorized role | Access denied (typically HTTP 403) |
| Proposal acceptance | Correct proposal and assignment statuses updated |
| Repeated full payment | No second completed payment for the same outstanding balance |
| Repeated review by the same participant | Duplicate review prevented |
| Refresh after data update | Database-backed changes remain visible |

For a frontend production build, run from `neuralhire-v2`:

```powershell
npm.cmd run build
```

For a backend syntax check, run from `neuralhire-backend`:

```powershell
node --check server.js
```

The normal demonstration uses the local Vite development server; a production build is not required to start that server.

| Problem | Resolution |
| --- | --- |
| `node` or `npm` not recognized | Install Node.js, then reopen the terminal. |
| PowerShell blocks `npm.ps1` | Use `npm.cmd` as shown. |
| Database connection failed | Start MySQL, check `.env`, port, credentials and imported database. |
| `Unknown database` | Import the schema into a fresh local MySQL instance. |
| Login rejected on fresh seed data | Initialize demo accounts using exactly one option above, select the correct role and check the generated or fixed password. |
| Freelancer login not permitted | Verify the freelancer is Approved via the administrator workspace. |
| API request failed / CORS | Confirm backend port 5000, frontend origin `http://localhost:5173` and `VITE_API_URL`. Restart after configuration changes. |
| Port already in use | Stop the conflicting process or align frontend/backend configuration before using different ports. |
| White screen | Inspect F12 → Console and the Vite terminal; verify dependencies, imports and build output. |
| No projects available | Create a new project with an unexpired deadline as Client, then refresh Freelancer Browse Projects. |

## Limitations and security

- This is a local academic demonstration, not a production-ready hosted service.
- Payment recording is simulated; there is no real payment gateway.
- AI refers to the marketplace domain; automated AI matching and real-time messaging are not claimed as implemented.
- Authentication, input validation, ownership checks and transaction handling are included in the integration design; comprehensive production security, load and concurrency testing remain necessary.
- Keep real credentials, JWT secrets, private database exports and `.env` files outside GitHub. Public demo passwords above are for fresh local test data only. Do not expose these accounts on an internet-facing server.
- A public deployment would require a secure hosted database, HTTPS, production configuration, restricted CORS, secure secret storage and deployment-specific routing. GitHub Pages alone cannot host the Express/MySQL backend.

---

**NeuralHire V2** · PUSL2019 Information Management & Retrieval · Academic group project

[Project repository](https://github.com/praveenmadushith2005-beep/IMR_Freelancing_system)
