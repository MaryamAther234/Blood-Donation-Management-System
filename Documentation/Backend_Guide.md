# Backend Guide: Login, Roles, Validation and API Testing

## 1. Running the backend (first time)
1. Load the database: `sudo mysql < Database/Blood_Donation.sql` (or run the file in MySQL Workbench).
2. In `Backend/` copy `.env.example` to `.env` and fill in your MySQL user/password and a `JWT_SECRET`.
3. `npm install`
4. `node scripts/seedUsers.js`  (creates 4 demo login accounts, passwords are stored hashed)
5. `node server.js`  ->  "Server is running on port 5000"
6. Check everything with `node tests/apiTest.js`  (it should end with "0 failed").

Demo accounts (username / password):

| Role | Username | Password |
|---|---|---|
| Manager | manager@bloodbank.local | Manager@123 |
| Nurse | nurse@bloodbank.local | Nurse@1234 |
| Lab Technician | lab@bloodbank.local | LabTech@123 |
| Receptionist | reception@bloodbank.local | Reception@123 |

## 2. How login works (the important idea)
1. The user sends `POST /api/users/login` with `{ "Username": "...", "Password": "..." }`.
2. The server finds the row in the `Users` table and uses **bcrypt** to compare the typed password with the stored
   `Password_Hash`. Passwords are never stored in plain text and a hash cannot be turned back into the password.
3. If it matches, the server creates a **JWT token** (a signed text containing the User_ID, valid for 8 hours) and sends it back.
4. For every later request the client sends the header `Authorization: Bearer <token>`.
5. The **`authenticate`** middleware checks the token signature and that the account still exists and is active.
6. The **`authorizeRoles` / `authorizeAccess`** middleware then checks whether the user's role is allowed to do this action.
   - not logged in / bad token -> **401**
   - logged in but role not allowed -> **403**

Files: `Backend/routes/userRoutes.js` (register + login), `Backend/middleware/authMiddleware.js` (checks),
`Backend/server.js` (which role may use which route).

## 3. Who can do what
"Read" = GET, "Write" = POST / PUT / DELETE. Manager can do everything.

| Module | Read | Write |
|---|---|---|
| donors, donor-phones, voluntary/replacement donors | all roles | manager, nurse, reception |
| donations, transfusions, transfusion-units, allocates | all roles | manager, nurse |
| recipients, hospitals | all roles | manager, reception |
| blood-requests (and request status procedure) | all roles | manager, nurse, reception |
| blood-units, blood-tests | all roles | manager, lab technician |
| blood-banks | all roles | manager |
| staff, staff-phones, nurses, lab-technicians, managers, reception, users | manager only | manager only |
| views | all roles (staff-details: manager only) | n/a |
| stored procedures: search donors / inventory | all roles | n/a |
| stored procedures: reports | manager only | n/a |
| subqueries | all roles | n/a |

## 4. Validation and error handling
- `Backend/utils/dbError.js` turns MySQL errors into clean answers `{ "message": "..." }`:
  400 invalid data (missing value, CHECK rule broken, bad date, unknown foreign key),
  409 conflict (duplicate ID, or record still used by other records), 404 not found, 500 unexpected (details only in the server console).
- `Backend/utils/crudRouter.js`: checks the primary key is sent, treats empty text as NULL, and a PUT updates **only the fields you send**.
- `Backend/utils/validate.js`: required-field and date checks used by the hand-written routes and report APIs.
- `server.js`: unknown `/api/...` URL -> 404 JSON, invalid JSON body -> 400.

## 5. Bugs fixed
- View routes used lowercase names (`vw_blood_inventory`) but the SQL creates `vw_Blood_Inventory`.
  On Linux MySQL table names are case-sensitive, so all 6 view APIs returned 500.
- No route was protected: the login code existed but was never applied.
- `donors`, `donations`, `blood-banks` had no "get one record" API (`GET /api/donors/D001`).
- A partial PUT used to set every missing column to NULL.
- A POST/PUT without a body crashed the route (Express 5 gives `req.body = undefined`).
- One database connection -> replaced by a connection pool (a single connection closes after MySQL's idle timeout).

## 6. Testing with Thunder Client
1. `POST http://localhost:5000/api/users/login`, Body (JSON): `{"Username":"manager@bloodbank.local","Password":"Manager@123"}`.
   Copy the `token` from the response.
2. In every other request open the **Auth** tab, choose **Bearer**, and paste the token
   (or add the header `Authorization: Bearer <token>`).
3. Try these (all JSON bodies use `Content-Type: application/json`):

| Request | Expected |
|---|---|
| `GET /api/donors` (no token) | 401 |
| `GET /api/donors` (manager token) | 200 + list |
| `GET /api/donors/D001` | 200 |
| `POST /api/donors` `{"Donor_ID":"D100","Name":"Test","DOB":"2000-01-01","Gender":"Male","Blood_Group":"O+"}` | 201 |
| same POST again | 409 duplicate |
| `POST /api/donors` `{}` | 400 missing fields |
| `POST /api/donors` with `"Gender":"Robot"` | 400 database rule |
| `PUT /api/donors/D100` `{"Name":"Test 2","DOB":"2000-01-01","Gender":"Male","Blood_Group":"O+"}` | 200 |
| `DELETE /api/donors/D100` | 200 |
| `DELETE /api/donors/D001` (has donations) | 409 |
| `GET /api/staff` with the nurse token | 403 |
| `GET /api/views/blood-inventory` | 200 |
| `GET /api/procedures/search-donors?bloodGroup=O%2B` | 200 |
| `GET /api/procedures/reports/weekly-donations?startDate=2026-01-01&endDate=2026-12-31` (manager) | 200 |
| same report with the nurse token | 403 |
| `PUT /api/procedures/requests/BR001/status` `{"status":"Approved"}` | 200 |
| same with `{"status":"Banana"}` | 400 invalid status |
| `GET /api/subqueries/top-donors` | 200 |

`node tests/apiTest.js` runs 200+ checks like these automatically.

## 7. Creating accounts for real staff
Log in as manager, then `POST /api/users/register` (with the manager token)
`{"Username":"nurse2@bloodbank.local","Password":"Password123","Role":"nurse","Staff_ID":"S004"}`.
The `Role` must be one of `manager`, `nurse`, `lab_technician`, `reception` and must match the staff member's role in the `Staff` table.

## 8. Input constraints (what every module accepts)
All rules are in **one file: `Backend/utils/validate.js`** (table `tableRules`), so they are easy to read and change.
The frontend forms use the same rules (`Frontend/src/constants/fieldRules.js`) to show the message before saving,
but the backend is the real guard: it rejects bad data from any source, such as Thunder Client. Every rejection is a **400** with a clear message.

| Kind of value | Rule | Used for |
|---|---|---|
| Person name | letters, spaces and `. ' -` only; 2-100 chars; **no digits or symbols** | Donor, Recipient, Staff `Name` |
| Place / short text | must contain letters (digits allowed, not only digits); 2-100 chars | Hospital name, Blood bank name, test type, qualification, specialty, department, reference document, role detail |
| Address | letters required; 5-200 chars; no unusual symbols | Hospital, Blood bank |
| Phone | digits only, optional `+` first, spaces/`-` allowed; 7-20 chars | Recipient, Hospital, Blood bank, Donor phone, Staff phone |
| IDs | letters, digits, `-`, `_`; no spaces; max 10 (Volunteer ID max 20) | every `*_ID` column |
| Choice lists | must be one of the allowed values | Gender, Blood group, Staff role, Unit status, Request status, Test result |
| Donor date of birth | real date, not in the future, donor aged 18-65 | Donor |
| Past dates | real date, not in the future | donation, collection, request, test, transfusion dates |
| Quantities | positive number, max 2 decimals, in range: donation and unit volume 50-1000 ml, request 50-10000 ml, transfused 10-1000 ml | Donation, Blood unit, Blood request, Transfusion unit |
| Two fields together | expiry date after collection date; a staff member cannot supervise themselves | Blood unit, Staff |
| Username | 3-50 chars, no spaces | login accounts |
| Password | the SQL procedure `sp_ValidatePasswordStrength` (8+ chars, upper, lower, digit, special) | register, onboard, change password |
| Spaces | spaces at the start/end of text are removed before saving (never for passwords) | all text fields |

If a value passes these checks, the database rules (NOT NULL, CHECK, FOREIGN KEY, UNIQUE) still apply as a second layer.
Test result values: the sample data uses `Passed` / `Failed`, the older frontend list used `Positive`, `Negative`, ...
so the backend and the form accept all of them.
Run `node tests/apiTest.js` to check all of this automatically (about 300 checks).
