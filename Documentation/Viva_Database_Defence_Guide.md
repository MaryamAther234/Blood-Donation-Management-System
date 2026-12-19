# Blood Donation Management System — Database Viva & Demo Defence Guide

**Course focus:** Database concepts demonstrated through a real 3-tier application  
**Database:** `BloodDonationDB` (MySQL)  
**Primary SQL script:** `Database/Blood_Donation.sql`  
**Password procedure (also installable alone):** `Database/sp_ValidatePasswordStrength.sql`  

This document is for **project preparation, demo narration, and viva defence**.  
It explains what lives in SQL, what the backend runs, and which frontend screens trigger those queries.

---

## 0. Golden rule (say this in viva)

> **The React frontend never executes SQL.**  
> The browser only calls REST APIs (`http://localhost:5000/api/...`).  
> The Express backend opens a MySQL connection and runs `SELECT` / `INSERT` / `UPDATE` / `DELETE` / `CALL` / transactions.  
> All integrity rules (PK, FK, CHECK, UNIQUE, procedures, views) live in the database.

```
[ React UI ]  --HTTP JSON-->  [ Express + mysql2 ]  --SQL-->  [ MySQL BloodDonationDB ]
     |                              |                              |
  forms, roles,                routes, JWT,                  tables, views,
  search boxes                 bcrypt, CRUD helper           procedures, CHECKs
```

If asked “where is SQL?”, answer: **`Database/Blood_Donation.sql`**, invoked by **`Backend/routes/*`** and **`Backend/utils/crudRouter.js`**.

---

## 1. Project features at a glance

| Feature module | Who uses it (UI role) | Main SQL objects |
|---|---|---|
| Landing + Login | Public / all staff | `Users` + `Staff` JOIN; bcrypt compare |
| Role dashboards | Manager / Nurse / Lab / Reception | `SELECT` counts on Staff, Blood_Unit, Blood_Request, etc. |
| Donor management + SQL search | Nurse, Receptionist | `Donor` CRUD + `CALL sp_SearchDonors` |
| Donation records | Nurse | `Donation` JOIN `Donor` + CRUD |
| Blood inventory + SQL search | Manager, Lab | `Blood_Unit` CRUD + `CALL sp_GetBloodInventory` |
| Blood tests | Lab | `Blood_Test` CRUD (FK to unit + lab tech) |
| Blood requests | Manager, Nurse, Reception | `Blood_Request` CRUD (+ optional `sp_UpdateRequestStatus`) |
| Recipients | Reception | `Recipient` CRUD |
| Hospitals | Manager, Reception | `Hospital` CRUD |
| Staff + login onboard | Manager | Transaction: `Staff` + role subtype + `Users` + `sp_ValidatePasswordStrength` |
| Transfusions | Nurse | `Transfusion` CRUD |
| Manager reports | Manager | `sp_WeeklyDonationReport`, `sp_MonthlyDonationReport`, `sp_TransfusionReport` |
| Views API | Backend ready (all roles for most views) | `vw_*` |
| Subquery API | Backend ready | 8 correlated / nested / aggregate subqueries |

---

## 2. Database file structure (`Blood_Donation.sql`)

The final script is organized roughly as:

1. **Drop / create database** `BloodDonationDB`
2. **21 base tables** (entities + subtypes + junction tables)
3. **Sample `INSERT` data** for demo
4. **8 “frontend-required” subquery examples** (also exposed as API routes)
5. **6 views** (`vw_*`)
6. **7 stored procedures** (search, inventory, status update, 3 reports, password strength)
7. Verification queries (`SHOW TABLES`, `SHOW PROCEDURE STATUS`, etc.)

Header comment historically said “6 procedures”; the project now includes a **7th**: `sp_ValidatePasswordStrength`.

---

## 3. Schema deep dive — 21 tables

### 3.1 Core entities

#### `Blood_Bank`
- **PK:** `Bank_ID`
- **Columns:** Name, Address, Phone (`UNIQUE`)
- **Why:** Physical storage location for blood units.
- **Connected to:** `Blood_Unit.Bank_ID` (FK)

#### `Donor`
- **PK:** `Donor_ID`
- **Columns:** Name, DOB, Gender, Blood_Group
- **CHECK:** Gender ∈ {Male, Female, Other}; Blood_Group ∈ {A+, A-, B+, B-, AB+, AB-, O+, O-}
- **Why:** Person who can donate; blood group is stored here (not on the unit row itself).
- **Connected to:** `Donation`, `Donor_Phone`, `Voluntary_Donor`, `Replacement_Donor`

#### `Staff`
- **PK:** `Staff_ID`
- **Columns:** Name, Role, Supervisor_ID (self-FK → `Staff`)
- **CHECK:** Role ∈ {Nurse, Lab Technician, Manager, Receptionist}
- **Why:** Unified staff roster; specialization lives in subtype tables.
- **Connected to:** phones, role subtypes, `Users`, `Allocates`, supervisor hierarchy

#### `Recipient`
- **PK:** `Recipient_ID`
- **Columns:** Name, Phone, Blood_Group (+ CHECK on blood group; `chk_recipient_phone`: Phone REGEXP '^0[0-9]{10}$', i.e. 11 digits starting with 0)
- **Connected to:** `Blood_Request`

#### `Hospital`
- **PK:** `Hospital_ID`
- **Columns:** Hospital_Name, Address, Phone (`UNIQUE`)
- **Connected to:** `Blood_Request`

#### `Donation`
- **PK:** `Donation_ID`
- **Columns:** Donation_Date, Quantity (`CHECK Quantity > 0`), Donor_ID (FK)
- **Why:** Event of collecting blood from a donor.
- **Connected to:** `Blood_Unit` (a unit is produced from a donation)

#### `Blood_Unit`
- **PK:** `Unit_ID`
- **Columns:** Collection_Date, Expiry_Date, Volume_ml, Status, Donation_ID, Bank_ID
- **CHECK:** Expiry > Collection; `chk_unit_shelf_life` Expiry ≤ Collection + 42 days; `chk_unit_volume` Volume > 0 and a multiple of 450 ml; Status ∈ {Available, Reserved, Issued, Expired, Discarded}
- **No Blood_Group column (3NF):** the group comes from Donation → Donor. The Add/Edit unit form asks for it only as a check; the API rejects it if it differs from the donor's group.
- **Why:** Inventory bag/unit tracked through lifecycle.
- **Important design point:** Blood group is **not** stored on the unit; it is derived by joining  
  `Blood_Unit → Donation → Donor`. Procedures/views do this join for you.

#### `Blood_Request`
- **PK:** `Request_ID`
- **Columns:** Request_Date, Status, Quantity, Blood_Group, Recipient_ID, Hospital_ID
- **CHECK:** Quantity > 0; Status ∈ {Pending, Approved, Rejected, Fulfilled, Cancelled}; blood group set
- **Connected to:** `Transfusion`, `Allocates`

#### `Blood_Test`
- **PK:** `Test_ID`
- **Columns:** Test_Date, Test_Type, Result, Unit_ID, Staff_ID
- **FKs:** Unit → `Blood_Unit`; Staff → **`Lab_Technician`** (not plain Staff)  
  So only lab technicians can be recorded as testers at DB level.

#### `Transfusion`
- **PK:** `Transfusion_ID`
- **Columns:** Transfusion_Date, Request_ID (FK → Blood_Request)
- **Why:** Clinical event fulfilling a request. Volume/units live in `Transfusion_Unit`.

---

### 3.2 Multivalued attributes (composite PKs)

| Table | PK | Meaning |
|---|---|---|
| `Donor_Phone` | (Donor_ID, Phone_No) | Donor can have many phones |
| `Staff_Phone` | (Staff_ID, Phone_No) | Staff can have many phones |

This is classic **1NF / multivalued attribute** modelling for a DB course viva.

---

### 3.3 Specialization / subtype tables

**Donor subtypes** (ISA-style, PK = FK to Donor):

| Table | Extra data |
|---|---|
| `Voluntary_Donor` | `Volunteer_ID` (UNIQUE) |
| `Replacement_Donor` | `Ref_Document` |

**Staff subtypes** (ISA-style, PK = FK to Staff):

| Table | Extra data |
|---|---|
| `Nurse` | Qualification |
| `Lab_Technician` | Lab_Specialty |
| `Manager` | Department |
| `Reception` | (Staff_ID only) |

**Viva line:** “We used **supertype/subtype** tables so shared staff attributes stay in `Staff`, while role-specific attributes stay in child tables. FK enforces that a Nurse row can exist only if that Staff_ID exists.”

---

### 3.4 Junction / association tables

| Table | PK | Purpose |
|---|---|---|
| `Transfusion_Unit` | (Transfusion_ID, Unit_ID) | Which units were used in a transfusion; `Quantity_ml`; **UNIQUE(Unit_ID)** so one unit cannot be transfused twice |
| `Allocates` | (Staff_ID, Request_ID, Unit_ID) | Which staff allocated which unit to which request |

---

### 3.5 Authentication table

#### `Users`
- **PK:** `User_ID` (AUTO_INCREMENT)
- **Columns:** Username (`UNIQUE`), Password_Hash, Role (`ENUM`), Staff_ID (`UNIQUE` FK → Staff), Is_Active, Created_At
- **Role ENUM:** `manager`, `nurse`, `lab_technician`, `reception`
- **Security notes for viva:**
  - Plain passwords are **never** stored.
  - Backend hashes with **bcrypt** after SQL password-strength validation.
  - One staff member ↔ at most one login (`Staff_ID UNIQUE`).

---

## 4. How tables connect (relationship map)

```
Blood_Bank 1───< Blood_Unit >───1 Donation >───1 Donor
                                      │
                                      └─── Donor_Phone / Voluntary_Donor / Replacement_Donor

Staff 1───< Users
Staff 1───< Staff_Phone
Staff 1─── Nurse / Lab_Technician / Manager / Reception   (subtypes)
Staff 1───< Allocates >─── Blood_Request / Blood_Unit
Staff (self) Supervisor_ID → Staff

Recipient 1───< Blood_Request >───1 Hospital
Blood_Request 1───< Transfusion 1───< Transfusion_Unit >───1 Blood_Unit
Blood_Unit 1───< Blood_Test >───1 Lab_Technician
```

**Cardinality talking points:**
- One Donor → many Donations  
- One Donation → many Blood_Units (schema allows; sample often 1:1)  
- One Request → many Transfusions / Allocates  
- One Unit → at most one Transfusion_Unit row (`UNIQUE Unit_ID`)

---

## 5. Integrity features to defend

| Mechanism | Where | What it guarantees |
|---|---|---|
| PRIMARY KEY | Every table | Entity uniqueness |
| FOREIGN KEY | Almost every dependent table | Referential integrity (no orphan units/requests) |
| UNIQUE | Username, phones, Volunteer_ID, Staff_ID in Users, Unit in Transfusion_Unit | No duplicates / one-login-per-staff / one-transfusion-per-unit |
| CHECK | Gender, blood groups, statuses, quantities, expiry | Domain integrity inside MySQL |
| ENUM | Users.Role | Restricted login roles |
| NOT NULL | Critical columns | Required attributes |
| SIGNAL SQLSTATE '45000' | Procedures | Custom business-rule errors returned to API |
| Transaction BEGIN/COMMIT/ROLLBACK | Staff onboard | All-or-nothing Staff + subtype + Users |

**Viva tip:** If delete fails from the UI, explain FK: “MySQL rejected DELETE because child rows still reference this PK.”

---

## 6. Views (`vw_*`) — explained

Views are **saved SELECT queries**. Backend reads them with `SELECT * FROM vw_...` in `Backend/routes/viewRoutes.js`.

### 6.1 `vw_Donor_Donation_History`
```sql
Donor LEFT JOIN Donation
```
**Why LEFT JOIN?** Include donors even if they never donated.  
**Use:** Donor history / coverage reports.

### 6.2 `vw_Staff_Details`
```sql
Staff
LEFT JOIN Staff AS Supervisor
LEFT JOIN Nurse / Lab_Technician / Manager
```
**Why:** One flat staff directory with supervisor name + role specialty.  
**Access:** Manager-only at API mount for `/staff-details`.

### 6.3 `vw_Blood_Inventory`
```sql
Blood_Unit
JOIN Donation JOIN Donor JOIN Blood_Bank
```
**Why:** Inventory UI needs blood group + bank name, which are not all on `Blood_Unit`.

### 6.4 `vw_Blood_Request_Details`
Joins request + recipient + hospital — ready-made request screen dataset.

### 6.5 `vw_Blood_Test_Details`
Joins test + unit + lab technician + staff name/specialty.

### 6.6 `vw_Transfusion_Details`
Joins transfusion → request → recipient → hospital, plus LEFT JOIN units used.

**API paths:**
| Endpoint | SQL |
|---|---|
| `GET /api/views/donor-donation-history` | `SELECT * FROM vw_Donor_Donation_History` |
| `GET /api/views/staff-details` | `SELECT * FROM vw_Staff_Details` |
| `GET /api/views/blood-inventory` | `SELECT * FROM vw_Blood_Inventory` |
| `GET /api/views/blood-request-details` | `SELECT * FROM vw_Blood_Request_Details` |
| `GET /api/views/blood-test-details` | `SELECT * FROM vw_Blood_Test_Details` |
| `GET /api/views/transfusion-details` | `SELECT * FROM vw_Transfusion_Details` |

Frontend helpers exist for some views in `api.js` (`fetchViewBloodInventory`, `fetchViewDonorDonationHistory`). Day-to-day screens mostly use **procedures + CRUD**; views remain strong **API / SQL-defence** material.

---

## 7. Stored procedures — full explanation

All defined in `Database/Blood_Donation.sql` (password also in `sp_ValidatePasswordStrength.sql`).  
Backend wrapper: `Backend/routes/procedureRoutes.js` (+ password util).

### 7.1 `sp_SearchDonors(p_Blood_Group, p_Name)`

**What it does:** Optional filters on Donor.  
- `NULL` blood group → ignore that filter  
- Name uses `LIKE CONCAT('%', p_Name, '%')`

**Why a procedure?** Encapsulates search logic in the DB; UI just passes parameters.

**Frontend wiring:**
- Page: `DonorSqlRecordsPage` (Nurse / Receptionist → Donors)
- API fn: `searchDonorsSql({ bloodGroup, name })`
- HTTP: `GET /api/procedures/search-donors?bloodGroup=&name=`
- Backend: `CALL sp_SearchDonors(?, ?)`

**CRUD still uses:** `POST/PUT/DELETE /api/donors` → direct `INSERT/UPDATE/DELETE` on `Donor`.

---

### 7.2 `sp_GetBloodInventory(p_Blood_Group, p_Status, p_Bank_ID)`

**What it does:** Multi-table inventory search:
```text
Blood_Unit → Donation → Donor (for Blood_Group)
Blood_Unit → Blood_Bank (for bank name)
```
Optional filters on group, status, bank.

**Frontend wiring:**
- Page: `InventorySqlRecordsPage` (Manager inventory / Lab units & inventory)
- API fn: `searchBloodInventorySql(...)`
- HTTP: `GET /api/procedures/blood-inventory?...`
- Backend: `CALL sp_GetBloodInventory(?, ?, ?)`

**CRUD mutations still hit:** `/api/blood-units` → table `Blood_Unit`.

---

### 7.3 `sp_UpdateRequestStatus(p_Request_ID, p_Status)`

**What it does:**
1. Validates status against allowed list (else `SIGNAL 45000`)
2. Checks request exists (else `SIGNAL`)
3. `UPDATE Blood_Request SET Status = ...`

**Why not only CHECK?** Procedure adds **existence check + clear error messages** before update.

**HTTP:** `PUT /api/procedures/requests/:requestId/status`  
(UI request screens currently update via normal CRUD `PUT /api/blood-requests/:id`; this procedure is available for status-focused workflows / demo.)

---

### 7.4 `sp_WeeklyDonationReport(p_StartDate, p_EndDate)`

**What it does:** Aggregate donations by `YEARWEEK(Donation_Date, 1)` between dates.  
Returns week key, count, sum of quantity.

**Frontend:** Manager → Reports → “Weekly donations”  
`GET /api/procedures/reports/weekly-donations?startDate&endDate`

---

### 7.5 `sp_MonthlyDonationReport(p_StartDate, p_EndDate)`

Same idea, grouped by `DATE_FORMAT(Donation_Date, '%Y-%m')`.

**Frontend:** Manager → Reports → “Monthly donations”

---

### 7.6 `sp_TransfusionReport(p_StartDate, p_EndDate)`

**What it does:** Join transfusion → request → recipient → hospital, LEFT JOIN units,  
`GROUP BY` transfusion, `COUNT` units, `SUM` volume.

**Frontend:** Manager → Reports → “Transfusions”

---

### 7.7 `sp_ValidatePasswordStrength(p_Password)`  ★ security

**Rules (enforced in SQL with `CHAR_LENGTH` + `REGEXP`):**
1. At least 8 characters  
2. Uppercase letter  
3. Lowercase letter  
4. Digit  
5. Special character (`[^A-Za-z0-9]`)

Failure → `SIGNAL SQLSTATE '45000'` with a clear `MESSAGE_TEXT`.  
Success → returns Status = `OK`.

**Where backend calls it:**
```text
CALL sp_ValidatePasswordStrength(?)
```
via `Backend/utils/validatePasswordSql.js` before bcrypt hash on:
1. `POST /api/staff/onboard` (Manager “Add staff + login”)
2. `POST /api/users/register` (user account creation)

**Frontend:** Staff form password checklist mirrors the same rules for UX;  
**database procedure remains the source of truth.**

---

## 8. Subqueries — explained (8 queries)

Defined in SQL file comments as “FRONTEND REQUIRED SUBQUERIES” and implemented as live APIs in `Backend/routes/subqueryRoutes.js`.

| # | API | SQL idea | Course concept |
|---|---|---|---|
| 1 | `GET /api/subqueries/donors-with-history` | `Donor_ID IN (SELECT Donor_ID FROM Donation)` | Non-correlated IN subquery |
| 2 | `GET /api/subqueries/donors-without-history` | `NOT EXISTS (donation for donor)` | Correlated EXISTS |
| 3 | `GET /api/subqueries/available-blood?bloodGroup=` | Available units whose donation’s donor has group X | Nested IN + JOIN |
| 4 | `GET /api/subqueries/banks-with-available-units` | Banks `EXISTS` available unit | Correlated EXISTS |
| 5 | `GET /api/subqueries/above-average-requests` | `Quantity > (SELECT AVG(Quantity) ...)` | Aggregate subquery |
| 6 | `GET /api/subqueries/tested-blood-units` | Unit `EXISTS` test with Result = 'Passed' | Correlated EXISTS |
| 7 | `GET /api/subqueries/top-donors` | Donors whose total donated > average of per-donor totals | JOIN + GROUP BY + HAVING + nested aggregate |
| 8 | `GET /api/subqueries/transfusions-with-recipients` | Nested INs + joins for transfusion/recipient detail | Nested subquery + JOIN |

**Defence tip:** Be ready to rewrite #2 as `NOT IN` vs `NOT EXISTS` and discuss NULL pitfalls.

These endpoints are **backend-complete** for demo with Postman / browser; the main React CRUD screens emphasize procedures + parameterized CRUD search.

---

## 9. Generic CRUD SQL pattern (most modules)

`Backend/utils/crudRouter.js` builds parameterized SQL for many tables:

| Action | SQL pattern |
|---|---|
| List | `SELECT * FROM Table` + optional `WHERE col = ?` + optional `q` → `CAST(col AS CHAR) LIKE ?` OR across columns |
| Get one | `SELECT * FROM Table WHERE PK = ?` |
| Create | `INSERT INTO Table (cols) VALUES (?, ...)` |
| Update | `UPDATE Table SET col = ? ... WHERE PK = ?` (only sent fields) |
| Delete | `DELETE FROM Table WHERE PK = ?` |

**Why `?` placeholders?** Prevents SQL injection; values bound separately.

### Tables using this helper (examples)

| Mount path | Table | PK |
|---|---|---|
| `/api/staff` | Staff | Staff_ID |
| `/api/recipients` | Recipient | Recipient_ID |
| `/api/hospitals` | Hospital | Hospital_ID |
| `/api/blood-units` | Blood_Unit | Unit_ID |
| `/api/blood-requests` | Blood_Request | Request_ID |
| `/api/blood-tests` | Blood_Test | Test_ID |
| `/api/transfusions` | Transfusion | Transfusion_ID |
| `/api/transfusion-units` | Transfusion_Unit | (Transfusion_ID, Unit_ID) |
| `/api/allocates` | Allocates | composite |
| `/api/donor-phones` | Donor_Phone | composite |
| `/api/staff-phones` | Staff_Phone | composite |
| `/api/voluntary-donors` | Voluntary_Donor | Donor_ID |
| `/api/replacement-donors` | Replacement_Donor | Donor_ID |
| `/api/nurses` | Nurse | Staff_ID |
| `/api/lab-technicians` | Lab_Technician | Staff_ID |
| `/api/managers` | Manager | Staff_ID |
| `/api/reception` | Reception | Staff_ID |
| `/api/blood-banks` | Blood_Bank | Bank_ID |

**Donors** and **Donations** use custom route files (same CRUD idea; donations list **JOINs Donor** for `Donor_Name` and supports `?q=` / `?Donor_ID=`).

---

## 10. Feature → Frontend → API → SQL (master map)

### 10.1 Login

| Layer | Detail |
|---|---|
| UI | `LoginPage` → username + password |
| API | `POST /api/users/login` `{ Username, Password }` |
| SQL | `SELECT U.*, S.Name FROM Users U JOIN Staff S ON U.Staff_ID = S.Staff_ID WHERE Username = ?` |
| App logic | `bcrypt.compare`; issue JWT; store in `localStorage` |
| Next requests | Header `Authorization: Bearer <token>` |

**Not SQL:** password comparison after fetch (hashing is app-side; strength rules are SQL on create).

---

### 10.2 Role dashboards

| Role | UI page | Typical queries |
|---|---|---|
| Manager | `ManagerDashboard` | `SELECT` counts via `/staff`, `/blood-units`, `/blood-requests` |
| Nurse / Lab / Reception | role dashboards | Similar list/count SELECTs for their modules |

---

### 10.3 Donors (SQL search + CRUD)

| UI action | Frontend | API | SQL |
|---|---|---|---|
| Search / filter | `DonorSqlRecordsPage` | `GET /procedures/search-donors` | `CALL sp_SearchDonors(?, ?)` |
| Add | modal form | `POST /donors` | `INSERT INTO Donor ...` |
| Edit | modal form | `PUT /donors/:id` | `UPDATE Donor SET ...` |
| Delete | confirm | `DELETE /donors/:id` | `DELETE FROM Donor WHERE Donor_ID = ?` |

Roles: Nurse, Receptionist.

---

### 10.4 Donations

| UI | API | SQL |
|---|---|---|
| List/search | `GET /donations?q=&Donor_ID=` | `SELECT ... FROM Donation dn JOIN Donor d ... WHERE ... LIKE` |
| Create/Update/Delete | POST/PUT/DELETE `/donations` | INSERT/UPDATE/DELETE on `Donation` |

Roles: Nurse (write), others may read per `server.js` ACL.

---

### 10.5 Blood inventory (SQL search + CRUD)

| UI action | API | SQL |
|---|---|---|
| Filter group/status/bank | `GET /procedures/blood-inventory` | `CALL sp_GetBloodInventory(?, ?, ?)` |
| Add/Edit/Delete unit | `/blood-units` | CRUD on `Blood_Unit` |

Roles: Manager, Lab Technician.

---

### 10.6 Blood requests / recipients / hospitals / tests / transfusions

All follow the **CrudRecordsPage** pattern:

```
UI toolbar search (?q=) + optional column filter
  → GET /api/<resource>?q=...&Status=...
  → parameterized SELECT with LIKE / equality
UI Add/Edit modal
  → POST / PUT
UI Delete
  → DELETE
```

| Module | Resource config | Table |
|---|---|---|
| Requests | `requestsResource` | Blood_Request |
| Recipients | `recipientsResource` | Recipient |
| Hospitals | `hospitalsResource` | Hospital |
| Tests | `testsResource` | Blood_Test |
| Transfusions | `transfusionsResource` | Transfusion |
| Staff list/edit/delete | `staffResource` (update/delete) | Staff |

CHECK constraints + FKs reject invalid blood groups, statuses, missing parents, etc.

---

### 10.7 Manager staff onboard + login credentials ★

| Step | What happens |
|---|---|
| UI | Manager → Staff → “Add staff + login” form (username, password, role, optional role detail) |
| Client validation | Mirrors SQL password rules (checklist) |
| API | `POST /api/staff/onboard` |
| SQL 1 | `CALL sp_ValidatePasswordStrength(?)` |
| SQL 2–4 (transaction) | `INSERT Staff` → `INSERT Nurse/Lab_Technician/Manager/Reception` → `INSERT Users` (hashed password) |
| Response | Returns credentials once for manager to share |
| Failure | `ROLLBACK` — no half-created staff/login |

**Why transaction?** Staff without login (or login without staff) would break the auth model.

---

### 10.8 Manager reports

| Report tab | Frontend fetcher | HTTP | Procedure |
|---|---|---|---|
| Weekly donations | `fetchWeeklyDonationReport` | `/procedures/reports/weekly-donations` | `sp_WeeklyDonationReport` |
| Monthly donations | `fetchMonthlyDonationReport` | `/procedures/reports/monthly-donations` | `sp_MonthlyDonationReport` |
| Transfusions | `fetchTransfusionReport` | `/procedures/reports/transfusions` | `sp_TransfusionReport` |

UI: date range → Run → table of aggregated SQL results.

---

## 11. Role-based access (DB roles ↔ API ↔ UI)

### Mapping

| Staff.Role (table CHECK) | Users.Role (ENUM) | Frontend route prefix |
|---|---|---|
| Manager | manager | `/manager` |
| Nurse | nurse | `/nurse` |
| Lab Technician | lab_technician | `/lab` |
| Receptionist | reception | `/receptionist` |

### Who can write what (from `server.js`)

| Module | Read | Write |
|---|---|---|
| Donors | all | Manager, Nurse, Reception |
| Donations / Transfusions / Allocates | all | Manager, Nurse |
| Blood units / tests | all | Manager, Lab |
| Requests | all | Manager, Nurse, Reception |
| Recipients / Hospitals | all | Manager, Reception |
| Staff / onboard / reports mount | Manager | Manager |
| Login / register bootstrap | public / special | — |

**Viva line:** “Authorization is enforced in the **backend** using JWT + role middleware. The UI hides menus, but the database/API still protect data if someone calls the API directly.”

---

## 12. End-to-end demo script (suggested order)

1. **Show SQL file** — 21 tables, CHECKs, FKs, views, procedures.  
2. **Login as Manager** — JOIN Users+Staff; JWT issued.  
3. **Staff onboard** — deliberately try weak password → SQL `SIGNAL` error; then strong password → transaction succeeds.  
4. **Inventory filters** — change blood group/status → `sp_GetBloodInventory`.  
5. **Donor search** — type name → `sp_SearchDonors`.  
6. **Add a request** — show CHECK on status/blood group if invalid.  
7. **Reports** — weekly/monthly/transfusion procedures with date range.  
8. **Delete guarded by FK** — try deleting a donor who has donations → explain error.  
9. **Optional Postman:** hit `/api/subqueries/top-donors` and `/api/views/blood-inventory` to show advanced SQL still served by backend.

---

## 13. Likely viva questions & strong answers

**Q: Why procedures instead of only frontend filtering?**  
A: Filtering runs in MySQL with indexes/joins close to data; logic is reusable by any client; inventory search needs multi-table joins that belong in the DB.

**Q: Why hash passwords if SQL validates strength?**  
A: Strength ≠ secrecy. SQL ensures quality; bcrypt ensures stored credentials cannot be reversed if the DB leaks. We store `Password_Hash`, never the password.

**Q: Difference between VIEW and PROCEDURE?**  
A: View = virtual table (SELECT). Procedure = named routine that can take parameters, run multiple statements, validate, UPDATE, SIGNAL errors.

**Q: What is a transaction here?**  
A: Staff onboard wraps multiple INSERTs; commit only if all succeed; else rollback.

**Q: How is blood group found for a unit?**  
A: Join unit → donation → donor. Views/procedures encapsulate that.

**Q: What fails if we delete a hospital used by requests?**  
A: FK from `Blood_Request.Hospital_ID` blocks delete (referential integrity).

**Q: IN vs EXISTS?**  
A: Both can express semi-joins; `EXISTS` often clearer for correlated “does any child row exist?” checks (donors without donations, banks with stock).

**Q: Does the frontend talk to MySQL?**  
A: No. Only HTTP → Express → MySQL.

---

## 14. File index (where to open during defence)

| Topic | Path |
|---|---|
| Full schema + views + procedures + sample data | `Database/Blood_Donation.sql` |
| Password procedure only | `Database/sp_ValidatePasswordStrength.sql` |
| CRUD SQL builder | `Backend/utils/crudRouter.js` |
| Procedure HTTP API | `Backend/routes/procedureRoutes.js` |
| View HTTP API | `Backend/routes/viewRoutes.js` |
| Subquery HTTP API | `Backend/routes/subqueryRoutes.js` |
| Login / Users SQL | `Backend/routes/userRoutes.js` |
| Staff onboard transaction | `Backend/routes/staffRoutes.js` |
| Password CALL helper | `Backend/utils/validatePasswordSql.js` |
| Role ACL mounts | `Backend/server.js` |
| Frontend API client | `Frontend/src/services/api.js` |
| Resource field definitions | `Frontend/src/constants/resources.js` |
| Routes by role | `Frontend/src/App.jsx` |
| Donor SQL UI | `Frontend/src/pages/shared/DonorSqlRecordsPage.jsx` |
| Inventory SQL UI | `Frontend/src/pages/shared/InventorySqlRecordsPage.jsx` |
| Reports UI | `Frontend/src/pages/manager/ManagerReportsPage.jsx` |
| Backend ops guide | `Documentation/Backend_Guide.md` |

---

## 15. Quick cheat sheet — “this button runs that SQL”

| UI control | SQL invoked |
|---|---|
| Sign in | `SELECT` Users ⨝ Staff by Username |
| Donors search box / blood group | `CALL sp_SearchDonors` |
| Inventory filters | `CALL sp_GetBloodInventory` |
| Most “Search…” toolbars | `SELECT ... WHERE ... LIKE ?` (CRUD list) |
| Add / Save on forms | `INSERT` / `UPDATE` (+ CHECKs/FKs) |
| Delete | `DELETE` (+ FK protect) |
| Add staff + login | `CALL sp_ValidatePasswordStrength` then transactional `INSERT`s |
| Run weekly/monthly/transfusion report | matching `CALL sp_*Report` |
| (API) Views pages / Postman | `SELECT * FROM vw_*` |
| (API) Subquery demos | nested/`EXISTS`/`HAVING` SELECTs |

---

## 16. One-paragraph project summary (memorize)

> Our Blood Donation Management System is a MySQL-backed application with 21 related tables, domain CHECKs, foreign keys, six analytical views, eight subquery endpoints, and seven stored procedures for donor search, inventory search, request status updates, managerial reports, and password-strength enforcement. A Node/Express API executes parameterized SQL and transactions; a React frontend never runs SQL itself—it calls role-protected REST endpoints so that every UI feature maps cleanly to database operations we can explain and defend.

---

*Generated for course viva / demo defence. Keep this file with the project under `Documentation/`.*
