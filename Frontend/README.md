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
- **Tables + Add/Edit forms** — donors, units, requests, staff, hospitals, etc.  
- **SQL search** — Donors use `sp_SearchDonors`; Inventory uses `sp_GetBloodInventory`  
- **Manager Reports** — weekly / monthly donations + transfusions (SQL procedures)

## Demo logins (temporary)

| Role | Email | Password |
|------|-------|----------|
| Manager | `manager@bloodbank.local` | `manager123` |
| Nurse | `nurse@bloodbank.local` | `nurse123` |
| Lab Technician | `lab@bloodbank.local` | `lab123` |
| Receptionist | `reception@bloodbank.local` | `reception123` |

When Backend JWT login is ready, we will replace this mock login.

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

- Real JWT login (waiting on Backend)  
- Delete buttons (if required)  
- Extra tables (phones, voluntary/replacement donors, etc.) if needed  
- Full page testing with live DB data  

## Color palette

`#FFF7F4` `#FBE6E2` `#5C0F1D` `#8F1423` `#C1121F` `#F4A7A3` `#2A1215`
