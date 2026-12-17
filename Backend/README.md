# Backend — Blood Donation Management System

Node.js + Express API that talks to **MySQL**.  
Frontend calls this server. SQL stays here / in the database — **not** in the frontend.

## How it connects

```text
Frontend (React)
    ↓  HTTP JSON  (http://localhost:5000/api/...)
Backend (Express)  ← JWT login check + role rules
    ↓  SQL / CALL procedures
MySQL (BloodDonationDB)
```

1. User logs in → Backend checks `Users` table (password hashed with bcrypt).  
2. Backend returns a **JWT token**.  
3. Frontend sends that token on later requests: `Authorization: Bearer <token>`.  
4. Routes run SQL (`SELECT` / `INSERT` / `UPDATE` / `CALL sp_...`) and return JSON.

## How to run

1. Load the database (MySQL Workbench or CLI) from `Database/Blood_Donation.sql`.  
2. In this folder, copy env file and fill your MySQL details + a secret:

```bash
copy .env.example .env
```

3. Install and seed demo users, then start:

```bash
cd Backend
npm install
node scripts/seedUsers.js
node server.js
```

You should see: `Server is running on port 5000`.

Optional check:

```bash
node tests/apiTest.js
```

## Demo logins

| Role | Username | Password |
|------|----------|----------|
| Manager | `manager@bloodbank.local` | `Manager@123` |
| Nurse | `nurse@bloodbank.local` | `Nurse@1234` |
| Lab Technician | `lab@bloodbank.local` | `LabTech@123` |
| Receptionist | `reception@bloodbank.local` | `Reception@123` |

Login API: `POST /api/users/login`  
Body: `{ "Username": "...", "Password": "..." }`

## Main folders

| Path | What it does |
|------|----------------|
| `server.js` | Starts the app, mounts routes, sets who can access what |
| `config/db.js` | MySQL connection pool |
| `routes/` | API endpoints (donors, units, login, procedures, views…) |
| `middleware/authMiddleware.js` | Checks JWT + role |
| `utils/` | Shared CRUD helper, validation, DB error messages |
| `scripts/seedUsers.js` | Creates the 4 demo login accounts |
| `tests/apiTest.js` | Quick API smoke tests |

## Useful API groups

- **CRUD** — `/api/donors`, `/api/blood-units`, `/api/blood-requests`, …  
- **Staff onboard (manager)** — `POST /api/staff/onboard`  
  Creates `Staff` + role table row + `Users` login in one step  
- **Password rules (SQL)** — `CALL sp_ValidatePasswordStrength(?)`  
  before create/register: 8+ chars, upper, lower, number, special  
  (script: `Database/sp_ValidatePasswordStrength.sql`)  
- **Login / users** — `/api/users`  
- **Stored procedures** — `/api/procedures/...` (search donors, inventory, reports)  
- **Views** — `/api/views/...`  
- **Public (no token)** — `/`, `/api/test`, `POST /api/users/login`

Most other routes need a valid token. Wrong/missing token → **401**.  
Logged in but wrong role → **403**.

## Roles (short)

- **Manager** — almost everything, including staff + reports  
- **Nurse** — donors, donations, transfusions, requests  
- **Lab Technician** — blood units + tests  
- **Receptionist** — donors, recipients, hospitals, requests  

Full access table: see `../Documentation/Backend_Guide.md`.

## Notes for Frontend

- Base URL: `http://localhost:5000/api`  
- After login, save the token and send it on every request  
- SQL search/reports depend on procedures existing in MySQL  
- Never put DB passwords or raw SQL in the frontend  

## Need more detail?

Read **`Documentation/Backend_Guide.md`** (roles table, Thunder Client steps, bug fixes).
