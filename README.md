<div align="center">

# 🩸 Blood Donation Management System

**A normalized, role-secured blood bank platform: from donor to donation, unit, test, request and transfusion.**

![MySQL](https://img.shields.io/badge/MySQL-8.0.16%2B-4479A1?logo=mysql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-black)
![Tests](https://img.shields.io/badge/API%20checks-311%20passing-brightgreen)

*Database Systems course project · COMSATS University, Lahore*

</div>

---

## Table of contents

1. [Overview](#overview)
2. [Key features](#key-features)
3. [Tech stack](#tech-stack)
4. [System architecture](#system-architecture)
5. [Database design](#database-design)
6. [Security model](#security-model)
7. [Data validation (defense in depth)](#data-validation-defense-in-depth)
8. [Project structure](#project-structure)
9. [Getting started](#getting-started)
10. [API overview](#api-overview)
11. [Testing](#testing)
12. [Troubleshooting](#troubleshooting)
13. [Team](#team)

---

## Overview

The **Blood Donation Management System (BDMS)** digitizes the full operational lifecycle of a blood bank:

```
Donor → Donation → Blood Unit → Lab Test → Allocation → Blood Request → Transfusion
```

It is built as a **three-tier architecture**: a React single-page application (presentation), an Express REST API (business logic and access control) and a **MySQL relational database** (persistence and integrity). The database is the system's source of truth. It is normalized to **3NF**, protected by **primary keys, foreign keys, UNIQUE and named CHECK constraints**, and exposes **6 views**, **7 stored procedures** and **8 analytical subqueries** that the application consumes directly.

The frontend **never talks to the database**. Every action is an authenticated HTTP request that the backend validates, authorizes and turns into a **parameterized SQL statement**.

---

## Key features

### Role-based workspaces

| Role | What they can do |
|---|---|
| **Manager** | Full oversight: staff onboarding (staff record + role record + login in one **transaction**), hospitals, blood inventory, blood requests, SQL-powered reports, operations reports, one-click database reset |
| **Nurse** | Donors, donations, transfusions, blood requests, patient care reports |
| **Lab Technician** | Blood units (collection, expiry, volume, blood-group verification), blood tests, inventory view, blood safety reports |
| **Receptionist** | Donors, recipients, hospitals, blood requests |

### Highlights

- 🔐 **JWT authentication + RBAC**: separate read and write permissions per role, re-checked against the database on every request
- 🧮 **SQL-native features**: inventory search and donor search via stored procedures, weekly/monthly/transfusion reports, view-backed dashboards
- 🩺 **Domain rules enforced in the database**: 42-day shelf life, 450 ml bag volumes, valid blood groups, statuses and phone formats
- 🧬 **Blood-group verification**: a unit's blood group is derived from its donor (3NF); the API rejects any unit entry whose stated group disagrees with the donor's
- 📅 **Self-maintaining date limits**: all date windows are computed from *today*, so nothing has to be updated by hand later
- ♻️ **Snapshot restore**: managers can reset the database to its baseline state without dropping tables, views or procedures
- 🧾 **Human-readable errors**: MySQL error codes are mapped to clear HTTP responses (400 / 401 / 403 / 404 / 409)

---

## Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| Database | **MySQL 8.0.16+** (InnoDB) | Relational storage, constraints, views, stored procedures |
| Backend | **Node.js**, **Express 5** | REST API, routing, middleware |
| DB driver | **mysql2** (connection pool) | Pooled, parameterized queries; promise-based transactions |
| Auth | **jsonwebtoken**, **bcryptjs** | Stateless sessions (8 h), salted password hashing |
| Config | **dotenv** | Secrets kept outside source control |
| Frontend | **React 19**, **React Router 7** | Role-based single-page application |
| Tooling | **Vite 8**, ESLint | Dev server, production build, linting |

---

## System architecture

```mermaid
flowchart TB
    subgraph Client["Presentation tier · React SPA (Vite, :5173)"]
        direction LR
        UI["Role dashboards<br/>Forms and tables"]
        AC["AuthContext<br/>(JWT in localStorage)"]
        API["services/api.js<br/>fetch wrapper"]
        UI --> API
        AC --> API
    end

    subgraph Server["Application tier · Express API (:5000)"]
        direction LR
        MW1["express.json()<br/>+ input trimming"]
        AUTH["authenticate<br/>verify JWT, load user"]
        RBAC["authorizeAccess<br/>read vs write roles"]
        VAL["validate.js<br/>format + cross-field rules"]
        RT["Routes<br/>CRUD · procedures · views · subqueries"]
        ERR["dbError.js<br/>MySQL errno → HTTP status"]
        MW1 --> AUTH --> RBAC --> VAL --> RT
        RT --> ERR
    end

    subgraph Data["Data tier · MySQL 8 (BloodDonationDB)"]
        direction LR
        T[("21 tables<br/>PK · FK · UNIQUE · CHECK")]
        V["6 views"]
        P["7 stored procedures"]
    end

    API -- "HTTP/JSON<br/>Authorization: Bearer token" --> MW1
    RT -- "parameterized SQL<br/>(connection pool)" --> T
    RT -- "SELECT * FROM vw_*" --> V
    RT -- "CALL sp_*(?, ?)" --> P
    V --> T
    P --> T
```

### Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor U as Staff user
    participant FE as React SPA
    participant BE as Express API
    participant DB as MySQL

    U->>FE: Sign in (username, password)
    FE->>BE: POST /api/users/login
    BE->>DB: SELECT ... FROM Users JOIN Staff WHERE Username = ?
    DB-->>BE: user row + Password_Hash
    BE->>BE: bcrypt.compare(password, hash)
    BE-->>FE: 200 · JWT {User_ID, Username, Role} (8 h)

    U->>FE: Add blood unit
    FE->>FE: Client-side validation (dates, volume, format)
    FE->>BE: POST /api/blood-units (Bearer token)
    BE->>DB: SELECT role FROM Users WHERE User_ID = ?
    BE->>BE: Token matches account? Role allowed to write?
    BE->>BE: validate.js format + cross-field rules
    BE->>DB: Look up donor's blood group via Donation → Donor
    BE->>DB: INSERT INTO Blood_Unit (...) VALUES (?, ?, ...)
    alt constraint violated
        DB-->>BE: errno 1452 / 1062 / 3819
        BE-->>FE: 400 / 409 with readable message
    else success
        DB-->>BE: OK
        BE-->>FE: 201 Created
    end
```

---

## Database design

### Entity-relationship diagram

```mermaid
erDiagram
    Donor ||--o{ Donation : makes
    Donor ||--o{ Donor_Phone : "has phones"
    Donor ||--o| Voluntary_Donor : "is a"
    Donor ||--o| Replacement_Donor : "is a"
    Donation ||--o{ Blood_Unit : yields
    Blood_Bank ||--o{ Blood_Unit : stores
    Blood_Unit ||--o{ Blood_Test : "is tested in"
    Lab_Technician ||--o{ Blood_Test : performs
    Staff ||--o{ Staff : supervises
    Staff ||--o{ Staff_Phone : "has phones"
    Staff ||--o| Nurse : "is a"
    Staff ||--o| Lab_Technician : "is a"
    Staff ||--o| Manager : "is a"
    Staff ||--o| Reception : "is a"
    Staff ||--o| Users : "logs in as"
    Recipient ||--o{ Blood_Request : places
    Hospital ||--o{ Blood_Request : raises
    Blood_Request ||--o{ Transfusion : "fulfilled by"
    Transfusion ||--o{ Transfusion_Unit : includes
    Blood_Unit ||--o| Transfusion_Unit : "used once in"
    Staff ||--o{ Allocates : allocates
    Blood_Request ||--o{ Allocates : "receives"
    Blood_Unit ||--o{ Allocates : "is allocated"

    Donor {
        varchar Donor_ID PK
        varchar Name
        date DOB
        varchar Gender "CHECK"
        varchar Blood_Group "CHECK"
    }
    Donation {
        varchar Donation_ID PK
        date Donation_Date
        decimal Quantity "CHECK > 0"
        varchar Donor_ID FK
    }
    Blood_Unit {
        varchar Unit_ID PK
        date Collection_Date
        date Expiry_Date "CHECK <= +42 days"
        decimal Volume_ml "CHECK multiple of 450"
        varchar Status "CHECK"
        varchar Donation_ID FK
        varchar Bank_ID FK
    }
    Blood_Bank {
        varchar Bank_ID PK
        varchar Name
        varchar Address
        varchar Phone UK
    }
    Blood_Test {
        varchar Test_ID PK
        date Test_Date
        varchar Test_Type
        varchar Result
        varchar Unit_ID FK
        varchar Staff_ID FK
    }
    Staff {
        varchar Staff_ID PK
        varchar Name
        varchar Role "CHECK"
        varchar Supervisor_ID FK
    }
    Users {
        int User_ID PK
        varchar Username UK
        varchar Password_Hash "bcrypt"
        enum Role
        varchar Staff_ID FK
        boolean Is_Active
        timestamp Created_At
    }
    Recipient {
        varchar Recipient_ID PK
        varchar Name
        varchar Phone "CHECK 11 digits"
        varchar Blood_Group "CHECK"
    }
    Hospital {
        varchar Hospital_ID PK
        varchar Hospital_Name
        varchar Address
        varchar Phone UK
    }
    Blood_Request {
        varchar Request_ID PK
        date Request_Date
        varchar Status "CHECK"
        decimal Quantity "CHECK > 0"
        varchar Blood_Group "CHECK"
        varchar Recipient_ID FK
        varchar Hospital_ID FK
    }
    Transfusion {
        varchar Transfusion_ID PK
        date Transfusion_Date
        varchar Request_ID FK
    }
    Transfusion_Unit {
        varchar Transfusion_ID PK
        varchar Unit_ID PK
        decimal Quantity_ml "CHECK > 0"
    }
    Allocates {
        varchar Staff_ID PK
        varchar Request_ID PK
        varchar Unit_ID PK
    }
    Donor_Phone {
        varchar Donor_ID PK
        varchar Phone_No PK
    }
    Staff_Phone {
        varchar Staff_ID PK
        varchar Phone_No PK
    }
    Voluntary_Donor {
        varchar Donor_ID PK
        varchar Volunteer_ID UK
    }
    Replacement_Donor {
        varchar Donor_ID PK
        varchar Ref_Document
    }
    Nurse {
        varchar Staff_ID PK
        varchar Qualification
    }
    Lab_Technician {
        varchar Staff_ID PK
        varchar Lab_Specialty
    }
    Manager {
        varchar Staff_ID PK
        varchar Department
    }
    Reception {
        varchar Staff_ID PK
    }
```

> In subtype, phone and junction tables the primary key columns are also foreign keys to their parent tables.

### Table catalogue (21 tables)

| Group | Tables | Design pattern |
|---|---|---|
| **Core lifecycle** | `Donor`, `Donation`, `Blood_Unit`, `Blood_Bank`, `Blood_Test`, `Blood_Request`, `Recipient`, `Hospital`, `Transfusion` | Strong entities linked by foreign keys |
| **Multivalued attributes** | `Donor_Phone`, `Staff_Phone` | Separate relations with composite PKs (**1NF**) |
| **Specialization (ISA)** | `Voluntary_Donor`, `Replacement_Donor`, `Nurse`, `Lab_Technician`, `Manager`, `Reception` | Supertype/subtype tables, PK = FK to parent |
| **Associative entities** | `Transfusion_Unit`, `Allocates` | Resolve M:N relationships (`Allocates` is **ternary**) |
| **Authentication** | `Users` | 1:1 with `Staff` (`Staff_ID UNIQUE`), bcrypt hashes only |

### Normalization highlights

- **1NF**: no repeating groups; donor and staff phones live in their own relations.
- **2NF**: no partial dependencies on composite keys. `Allocates`, `Donor_Phone` and `Staff_Phone` are all-key relations, and in `Transfusion_Unit` the `UNIQUE(Unit_ID)` column is itself a candidate key, so `Quantity_ml` depends on a full key.
- **3NF**: no transitive dependencies. A unit's blood group is **not stored** in `Blood_Unit`; it is derived via `Blood_Unit → Donation → Donor`, so it can never disagree with the donor's record.
- **Recursive relationship**: `Staff.Supervisor_ID → Staff.Staff_ID` models the supervision hierarchy.

### Integrity constraints

| Mechanism | Examples | Guarantees |
|---|---|---|
| `PRIMARY KEY` | every table; composite keys on junction and phone tables | Entity integrity |
| `FOREIGN KEY` (RESTRICT) | `Donation.Donor_ID`, `Blood_Unit.Bank_ID`, `Blood_Test.Staff_ID → Lab_Technician` | No orphan rows; only lab technicians can be recorded as testers |
| `UNIQUE` | `Users.Username`, `Users.Staff_ID`, `Transfusion_Unit.Unit_ID`, bank/hospital phones | One login per staff member; a unit is transfused at most once |
| `CHECK` | genders, blood groups, statuses, positive quantities, `Expiry_Date > Collection_Date` | Domain integrity |
| **Named `CHECK`** | `chk_unit_shelf_life`: expiry ≤ collection + 42 days | Realistic blood shelf life |
| | `chk_unit_volume`: `MOD(Volume_ml, 450) = 0` | Whole 450 ml bags only |
| | `chk_recipient_phone`: `REGEXP '^0[0-9]{10}$'` | 11-digit numeric phone numbers |
| `ENUM` | `Users.Role` | Fixed set of login roles |
| `SIGNAL SQLSTATE '45000'` | inside stored procedures | Custom business-rule errors surfaced to the API |
| **Transactions** | staff onboarding, database reset | All-or-nothing writes (`BEGIN` / `COMMIT` / `ROLLBACK`) |

### Views

| View | Purpose |
|---|---|
| `vw_Donor_Donation_History` | Every donor with their donations (`LEFT JOIN`, so donors with none still appear) |
| `vw_Staff_Details` | Staff + supervisor name (self-join) + role-specific attributes |
| `vw_Blood_Inventory` | Units joined with donor blood group and blood bank (4-table join) |
| `vw_Blood_Request_Details` | Requests with recipient and hospital details |
| `vw_Blood_Test_Details` | Tests with the technician who performed them |
| `vw_Transfusion_Details` | Transfusions with request, recipient, hospital and units used |

### Stored procedures

| Procedure | Purpose |
|---|---|
| `sp_SearchDonors(blood_group, name)` | Optional-parameter donor search (`NULL` = no filter) |
| `sp_GetBloodInventory(blood_group, status, bank_id)` | Multi-filter inventory search across 4 tables |
| `sp_UpdateRequestStatus(request_id, status)` | Validated status update with `SIGNAL` errors |
| `sp_WeeklyDonationReport(start, end)` | Donations aggregated by ISO week (`YEARWEEK`) |
| `sp_MonthlyDonationReport(start, end)` | Donations aggregated by month |
| `sp_TransfusionReport(start, end)` | Transfusions with units and total volume |
| `sp_ValidatePasswordStrength(password)` | Enforces password policy in SQL before a login is created |

### Analytical subqueries

Eight subquery-powered reports (exposed under `/api/subqueries/*` and the role reports pages) demonstrate `IN`, `EXISTS`, `NOT EXISTS`, scalar `AVG` comparisons, `HAVING` with nested derived tables, and multi-level nesting. Examples: donors who never donated, banks holding available stock, top donors above the average donation total.

---

## Security model

| Concern | Implementation |
|---|---|
| **Password storage** | bcrypt (salted, cost 10); plaintext is never persisted |
| **Password policy** | Enforced by `sp_ValidatePasswordStrength` (length, upper, lower, digit, special) |
| **Sessions** | Stateless JWT (8 h) carrying `User_ID`, `Username`, `Role` |
| **Session integrity** | On every request the user is re-loaded from `Users`; deactivated accounts and tokens that no longer match the account are rejected with **401** |
| **Authorization** | Route-level RBAC with separate **read** (GET) and **write** (POST/PUT/DELETE) role lists |
| **SQL injection** | 100% parameterized queries (`?` placeholders); table and column names come only from server code |
| **Enumeration resistance** | Identical error for unknown username and wrong password |
| **Secrets** | `.env` is git-ignored; `.env.example` documents the required keys |
| **Error hygiene** | Raw MySQL errors are logged server-side only; clients receive clean messages |

---

## Data validation (defense in depth)

Every value crosses **three independent checkpoints** before it is stored:

```mermaid
flowchart LR
    A["User input"] --> B{"1 · Frontend<br/>validation.js"}
    B -- invalid --> X1["Inline field error"]
    B -- valid --> C{"2 · Backend<br/>validate.js"}
    C -- invalid --> X2["400 + message"]
    C -- valid --> D{"3 · MySQL<br/>PK · FK · UNIQUE · CHECK"}
    D -- violated --> X3["dbError.js →<br/>400 / 409 + message"]
    D -- satisfied --> E[("Row committed")]
```

**Date windows are relative to today**, so they never go stale:

| Field | Allowed range |
|---|---|
| Date of birth | Donor aged **18–65** |
| Donation / collection / request / test / transfusion dates | Within the **last 365 days**, not in the future |
| Expiry date | **1–42 days** after collection (auto-suggested as collection + 42) |
| Unit volume | **450** or **900** ml |
| Recipient phone | **11 digits** starting with `0` (e.g. `03001234567`) |

---

## Project structure

```
Blood-Donation-Management-System/
├── Database/
│   ├── Blood_Donation.sql                  # Schema, constraints, sample data, views, procedures
│   ├── sp_ValidatePasswordStrength.sql     # Password policy procedure (standalone)
│   └── migration_unit_and_phone_rules.sql  # Adds new CHECKs to an existing database
├── Backend/
│   ├── server.js                # App entry: middleware, RBAC table, route mounting
│   ├── config/db.js             # mysql2 connection pool
│   ├── middleware/authMiddleware.js
│   ├── routes/                  # One router per module + procedures, views, subqueries, reset
│   ├── utils/
│   │   ├── crudRouter.js        # Generic parameterized CRUD generator
│   │   ├── validate.js          # All input rules (formats, ranges, cross-field checks)
│   │   ├── dbError.js           # MySQL errno → HTTP status + message
│   │   └── restoreDbSnapshot.js # Transactional reset to baseline data
│   ├── scripts/                 # seedUsers.js, captureDbSnapshot.js, installPasswordProcedure.js
│   ├── data/db-baseline.json    # Baseline snapshot used by the reset feature
│   ├── tests/apiTest.js         # End-to-end API test suite
│   └── .env.example
├── Frontend/
│   └── src/
│       ├── pages/               # Role dashboards, records pages, reports
│       ├── components/          # Layout, forms, tables, modal
│       ├── constants/           # Resources (fields/columns), roles, options, field rules
│       ├── services/api.js      # REST client (adds Bearer token, handles 401)
│       └── utils/validation.js  # Client-side rules mirroring the backend
└── Documentation/
    ├── Backend_Guide.md
    ├── Viva_Database_Defence_Guide.md
    └── Database_Schema/
```

---

## Getting started

### Prerequisites

- **MySQL 8.0.16 or newer** (CHECK constraints are enforced from 8.0.16)
- **Node.js 20.19+** and npm
- Git

### 1. Clone

```bash
git clone https://github.com/MaryamAther234/Blood-Donation-Management-System.git
cd Blood-Donation-Management-System
```

### 2. Create the database

```bash
mysql -u root -p < Database/Blood_Donation.sql
```

> On Linux, if `root` authenticates through the system account, use `sudo mysql < Database/Blood_Donation.sql`.

The script drops and recreates `BloodDonationDB` with all tables, constraints, sample data, views and procedures.

### 3. Create the application user

```sql
CREATE USER 'bloodapp'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL ON BloodDonationDB.* TO 'bloodapp'@'localhost';
FLUSH PRIVILEGES;
```

### 4. Configure the backend

```bash
cd Backend
cp .env.example .env      # Windows: copy .env.example .env
```

| Variable | Description |
|---|---|
| `DB_HOST` | Usually `localhost` |
| `DB_USER` | `bloodapp` |
| `DB_PASSWORD` | Password from step 3 |
| `DB_NAME` | `BloodDonationDB` |
| `JWT_SECRET` | Any long random string |
| `PORT` | Optional, default `5000` |

### 5. Install, seed logins, run the API

```bash
npm install
node scripts/seedUsers.js   # creates the 4 demo accounts (hashed)
node server.js              # → "Server is running on port 5000"
```

### 6. Run the frontend (new terminal)

```bash
cd Frontend
npm install
npm run dev                 # → http://localhost:5173
```

### Demo accounts

| Role | Username | Password |
|---|---|---|
| Manager | `manager@bloodbank.local` | `Manager@123` |
| Nurse | `nurse@bloodbank.local` | `Nurse@1234` |
| Lab Technician | `lab@bloodbank.local` | `LabTech@123` |
| Receptionist | `reception@bloodbank.local` | `Reception@123` |

> **Reloading the database** recreates the users. Log in again afterwards. Old sessions are detected and sent back to the login page.

### Upgrading an existing database

To add the shelf-life, volume and phone constraints **without losing data**:

```bash
mysql -u root -p < Database/migration_unit_and_phone_rules.sql
```

---

## API overview

Base URL: `http://localhost:5000/api` · All routes except login require `Authorization: Bearer <token>`.

| Endpoint group | Read (GET) | Write (POST/PUT/DELETE) |
|---|---|---|
| `/users/login` | public | public |
| `/donors`, `/donor-phones`, `/voluntary-donors`, `/replacement-donors` | all roles | Manager, Nurse, Receptionist |
| `/donations` | all roles | Manager, Nurse |
| `/blood-units`, `/blood-tests` | all roles | Manager, Lab Technician |
| `/blood-requests` | all roles | Manager, Nurse, Receptionist |
| `/recipients`, `/hospitals` | all roles | Manager, Receptionist |
| `/transfusions`, `/transfusion-units`, `/allocates` | all roles | Manager, Nurse |
| `/blood-banks` | all roles | Manager |
| `/staff` (incl. `/staff/onboard`), `/nurses`, `/lab-technicians`, `/managers`, `/staff-phones`, `/reception` | Manager | Manager |
| `/procedures/search-donors`, `/procedures/blood-inventory` | all roles | n/a |
| `/procedures/reports/*` | Manager | n/a |
| `/procedures/requests/:id/status` | n/a | Manager, Nurse, Receptionist |
| `/views/*` | all roles (`staff-details`: Manager) | n/a |
| `/subqueries/*` | all roles | n/a |
| `/admin/reset-database` | n/a | Manager |

### Error responses

| Status | Meaning | Typical cause |
|---|---|---|
| `400` | Invalid input | Format/range rule, CHECK violation, missing foreign record (1452), `SIGNAL` from a procedure |
| `401` | Not authenticated | Missing, expired or outdated token; inactive account |
| `403` | Not authorized | Role not allowed for this action |
| `404` | Not found | Unknown record or route |
| `409` | Conflict | Duplicate key (1062) or record still referenced (1451) |
| `500` | Server error | Unexpected failure (details logged server-side only) |

---

## Testing

With the API running and demo users seeded:

```bash
cd Backend
node tests/apiTest.js
```

The suite exercises **login, role permissions, CRUD on every module, input validation, constraint handling, views, stored procedures and reports**. It creates temporary records, cleans them up, and finishes with `RESULT: 311 passed, 0 failed`. Test dates are computed relative to today, so the suite stays valid over time.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Database connection failed` | Start MySQL (`sudo systemctl start mysqld`) and check the `.env` credentials |
| `ER_ACCESS_DENIED_ERROR` | `DB_PASSWORD` doesn't match the `bloodapp` user |
| `EADDRINUSE :5000` | An old backend is still running; stop it and restart |
| Login says "Invalid username or password" right after a DB reload | Run `node scripts/seedUsers.js` |
| Sent to the login page unexpectedly | Your session predates a database reload; log in again |
| CHECK constraints not enforced | Upgrade to MySQL **8.0.16+** |
| `Table '...' doesn't exist` on Linux | MySQL table names are case-sensitive on Linux; use the exact names (e.g. `Hospital`) |

---

## Team

| # | Member |
|---|---|
| 1 | **Maryam Ather** |
| 2 | **Mubashira Ihsan** |
| 3 | **Khadija Arshad** |
| 4 | **Anas Shakir** |
| 5 | **Abdullah Asghar** |

<div align="center">

*Built for the Database Systems course · COMSATS University, Lahore*

</div>
