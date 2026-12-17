# Frontend — Blood Donation Management System

React + Vite app for **Member 1 (Frontend)**.  
Open this folder, run the app, then talk to Backend on port `5000`.

## How to run

```bash
cd Frontend
npm install
npm run dev
```

Backend should be running at `http://localhost:5000`.

## What was built

- **Landing page** (`/`) — project intro + button to login  
- **Login** (`/login`) — demo accounts for 4 roles (mock auth for now)  
- **Role dashboards** — Manager, Nurse, Lab Technician, Receptionist  
- **Sidebar** — role menus, collapse/expand  
- **Tables + Add/Edit/Delete** — donors, units, requests, staff, hospitals, etc.  
- **Manager staff onboard** — adding staff also creates Users login (username/password)  
- **SQL search** — Donors/Inventory use stored procedures; other tables use MySQL `WHERE` / `LIKE` via API query params  
- **Manager Reports** — weekly / monthly donations + transfusions (SQL procedures)

## Demo logins (Users table / seed script)

Login uses **Username + Password** (same as Backend `POST /api/users/login`).

| Role | Username | Password |
|------|----------|----------|
| Manager | `manager@bloodbank.local` | `Manager@123` |
| Nurse | `nurse@bloodbank.local` | `Nurse@1234` |
| Lab Technician | `lab@bloodbank.local` | `LabTech@123` |
| Receptionist | `reception@bloodbank.local` | `Reception@123` |

Run `node scripts/seedUsers.js` in Backend first if these accounts are missing.

## Folder map (quick)

| Path | What it is |
|------|------------|
| `src/pages/` | Screens (landing, login, role pages) |
| `src/components/` | Layout, tables, forms, modal |
| `src/services/api.js` | All API calls to Backend |
| `src/context/` | Auth (login session) |
| `src/constants/` | Roles, form fields, options |
| `src/styles/` | Colors + UI styles |

## Notes for other members

**Backend (Member 2)**  
- Frontend calls: `http://localhost:5000/api/...`  
- Needs CORS open (already used in project)  
- Important routes we use: CRUD modules, `/api/procedures/...`, `/api/views/...`  
- Please keep procedure URLs stable; Reports + SQL search depend on them  
- When Login + JWT is done, tell Frontend the endpoint + token format so we can swap mock auth  

**Database (Member 3)**  
- SQL search/reports assume these procedures exist:  
  `sp_SearchDonors`, `sp_GetBloodInventory`,  
  `sp_WeeklyDonationReport`, `sp_MonthlyDonationReport`, `sp_TransfusionReport`  
- Staff roles in DB today: Nurse, Lab Technician, Manager  
- Receptionist is a **frontend login role**; Users table / auth roles should include all 4 when ready  

## Not done yet (Frontend)

- Extra tables (phones, voluntary/replacement donors, etc.) if needed  
- Full page testing with live DB data  

## Color palette

`#FFF7F4` `#FBE6E2` `#5C0F1D` `#8F1423` `#C1121F` `#F4A7A3` `#2A1215`
