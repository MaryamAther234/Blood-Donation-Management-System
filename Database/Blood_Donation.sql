
-- =========================================
-- BLOOD DONATION MANAGEMENT SYSTEM
-- FINAL DATABASE SCRIPT
-- 21 TABLES | 6 VIEWS | 6 PROCEDURES
-- =========================================

DROP DATABASE IF EXISTS BloodDonationDB;

CREATE DATABASE BloodDonationDB;

USE BloodDonationDB;


-- =========================================
-- 1. BLOOD BANK
-- =========================================

CREATE TABLE Blood_Bank (
    Bank_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Address VARCHAR(200) NOT NULL,
    Phone VARCHAR(20) NOT NULL UNIQUE
);


-- =========================================
-- 2. DONOR
-- =========================================

CREATE TABLE Donor (
    Donor_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    DOB DATE NOT NULL,
    Gender VARCHAR(10) NOT NULL,
    Blood_Group VARCHAR(3) NOT NULL,

    CHECK (Gender IN ('Male', 'Female', 'Other')),

    CHECK (Blood_Group IN (
        'A+', 'A-', 'B+', 'B-',
        'AB+', 'AB-', 'O+', 'O-'
    ))
);


-- =========================================
-- 3. STAFF
-- =========================================

CREATE TABLE Staff (
    Staff_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Role VARCHAR(30) NOT NULL,
    Supervisor_ID VARCHAR(10),

    CHECK (Role IN (
        'Nurse',
        'Lab Technician',
        'Manager',
        'Receptionist'
    )),

    FOREIGN KEY (Supervisor_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 4. RECIPIENT
-- =========================================

CREATE TABLE Recipient (
    Recipient_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    Blood_Group VARCHAR(3) NOT NULL,

    CHECK (Blood_Group IN (
        'A+', 'A-', 'B+', 'B-',
        'AB+', 'AB-', 'O+', 'O-'
    )),

    -- Pakistani phone format: digits only, 11 digits, starts with 0
    -- (mobile 03XXXXXXXXX or landline such as 042XXXXXXXX)
    CONSTRAINT chk_recipient_phone
        CHECK (Phone REGEXP '^0[0-9]{10}$')
);


-- =========================================
-- 5. HOSPITAL
-- =========================================

CREATE TABLE Hospital (
    Hospital_ID VARCHAR(10) PRIMARY KEY,
    Hospital_Name VARCHAR(100) NOT NULL,
    Address VARCHAR(200) NOT NULL,
    Phone VARCHAR(20) NOT NULL UNIQUE
);


-- =========================================
-- 6. DONATION
-- =========================================

CREATE TABLE Donation (
    Donation_ID VARCHAR(10) PRIMARY KEY,
    Donation_Date DATE NOT NULL,
    Quantity DECIMAL(8,2) NOT NULL,
    Donor_ID VARCHAR(10) NOT NULL,

    CHECK (Quantity > 0),

    FOREIGN KEY (Donor_ID)
        REFERENCES Donor(Donor_ID)
);


-- =========================================
-- 7. DONOR PHONE
-- =========================================

CREATE TABLE Donor_Phone (
    Donor_ID VARCHAR(10) NOT NULL,
    Phone_No VARCHAR(20) NOT NULL,

    PRIMARY KEY (Donor_ID, Phone_No),

    FOREIGN KEY (Donor_ID)
        REFERENCES Donor(Donor_ID)
);


-- =========================================
-- 8. STAFF PHONE
-- =========================================

CREATE TABLE Staff_Phone (
    Staff_ID VARCHAR(10) NOT NULL,
    Phone_No VARCHAR(20) NOT NULL,

    PRIMARY KEY (Staff_ID, Phone_No),

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 9. VOLUNTARY DONOR
-- =========================================

CREATE TABLE Voluntary_Donor (
    Donor_ID VARCHAR(10) PRIMARY KEY,
    Volunteer_ID VARCHAR(20) NOT NULL UNIQUE,

    FOREIGN KEY (Donor_ID)
        REFERENCES Donor(Donor_ID)
);


-- =========================================
-- 10. REPLACEMENT DONOR
-- =========================================

CREATE TABLE Replacement_Donor (
    Donor_ID VARCHAR(10) PRIMARY KEY,
    Ref_Document VARCHAR(100) NOT NULL,

    FOREIGN KEY (Donor_ID)
        REFERENCES Donor(Donor_ID)
);


-- =========================================
-- 11. NURSE
-- =========================================

CREATE TABLE Nurse (
    Staff_ID VARCHAR(10) PRIMARY KEY,
    Qualification VARCHAR(100) NOT NULL,

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 12. LAB TECHNICIAN
-- =========================================

CREATE TABLE Lab_Technician (
    Staff_ID VARCHAR(10) PRIMARY KEY,
    Lab_Specialty VARCHAR(100) NOT NULL,

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 13. MANAGER
-- =========================================

CREATE TABLE Manager (
    Staff_ID VARCHAR(10) PRIMARY KEY,
    Department VARCHAR(100) NOT NULL,

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 14. RECEPTION
-- =========================================

CREATE TABLE Reception (
    Staff_ID VARCHAR(10) PRIMARY KEY,

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 15. USERS
-- =========================================

CREATE TABLE Users (
    User_ID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password_Hash VARCHAR(255) NOT NULL,

    Role ENUM(
        'manager',
        'nurse',
        'lab_technician',
        'reception'
    ) NOT NULL,

    Staff_ID VARCHAR(10) NOT NULL UNIQUE,
    Is_Active BOOLEAN DEFAULT TRUE,
    Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID)
);


-- =========================================
-- 16. BLOOD UNIT
-- =========================================

CREATE TABLE Blood_Unit (
    Unit_ID VARCHAR(10) PRIMARY KEY,
    Collection_Date DATE NOT NULL,
    Expiry_Date DATE NOT NULL,
    Volume_ml DECIMAL(8,2) NOT NULL,
    Status VARCHAR(30) NOT NULL,
    Donation_ID VARCHAR(10) NOT NULL,
    Bank_ID VARCHAR(10) NOT NULL,

    CHECK (Expiry_Date > Collection_Date),

    -- Whole blood / red cells can be stored for at most 42 days
    CONSTRAINT chk_unit_shelf_life
        CHECK (Expiry_Date <= DATE_ADD(Collection_Date, INTERVAL 42 DAY)),

    -- One standard blood bag = 450 ml, so volume is a multiple of 450
    CONSTRAINT chk_unit_volume
        CHECK (Volume_ml > 0 AND MOD(Volume_ml, 450) = 0),

    CHECK (Status IN (
        'Available',
        'Reserved',
        'Issued',
        'Expired',
        'Discarded'
    )),

    FOREIGN KEY (Donation_ID)
        REFERENCES Donation(Donation_ID),

    FOREIGN KEY (Bank_ID)
        REFERENCES Blood_Bank(Bank_ID)
);


-- =========================================
-- 17. BLOOD REQUEST
-- =========================================

CREATE TABLE Blood_Request (
    Request_ID VARCHAR(10) PRIMARY KEY,
    Request_Date DATE NOT NULL,
    Status VARCHAR(30) NOT NULL,
    Quantity DECIMAL(8,2) NOT NULL,
    Blood_Group VARCHAR(3) NOT NULL,
    Recipient_ID VARCHAR(10) NOT NULL,
    Hospital_ID VARCHAR(10) NOT NULL,

    CHECK (Quantity > 0),

    CHECK (Status IN (
        'Pending',
        'Approved',
        'Rejected',
        'Fulfilled',
        'Cancelled'
    )),

    CHECK (Blood_Group IN (
        'A+', 'A-', 'B+', 'B-',
        'AB+', 'AB-', 'O+', 'O-'
    )),

    FOREIGN KEY (Recipient_ID)
        REFERENCES Recipient(Recipient_ID),

    FOREIGN KEY (Hospital_ID)
        REFERENCES Hospital(Hospital_ID)
);


-- =========================================
-- 18. BLOOD TEST
-- =========================================

CREATE TABLE Blood_Test (
    Test_ID VARCHAR(10) PRIMARY KEY,
    Test_Date DATE NOT NULL,
    Test_Type VARCHAR(100) NOT NULL,
    Result VARCHAR(50) NOT NULL,
    Unit_ID VARCHAR(10) NOT NULL,
    Staff_ID VARCHAR(10) NOT NULL,

    FOREIGN KEY (Unit_ID)
        REFERENCES Blood_Unit(Unit_ID),

    FOREIGN KEY (Staff_ID)
        REFERENCES Lab_Technician(Staff_ID)
);


-- =========================================
-- 19. TRANSFUSION
-- =========================================

CREATE TABLE Transfusion (
    Transfusion_ID VARCHAR(10) PRIMARY KEY,
    Transfusion_Date DATE NOT NULL,
    Request_ID VARCHAR(10) NOT NULL,

    FOREIGN KEY (Request_ID)
        REFERENCES Blood_Request(Request_ID)
);


-- =========================================
-- 20. TRANSFUSION UNIT
-- =========================================

CREATE TABLE Transfusion_Unit (
    Transfusion_ID VARCHAR(10) NOT NULL,
    Unit_ID VARCHAR(10) NOT NULL,
    Quantity_ml DECIMAL(8,2) NOT NULL,

    PRIMARY KEY (Transfusion_ID, Unit_ID),

    UNIQUE (Unit_ID),

    CHECK (Quantity_ml > 0),

    FOREIGN KEY (Transfusion_ID)
        REFERENCES Transfusion(Transfusion_ID),

    FOREIGN KEY (Unit_ID)
        REFERENCES Blood_Unit(Unit_ID)
);


-- =========================================
-- 21. ALLOCATES
-- =========================================

CREATE TABLE Allocates (
    Staff_ID VARCHAR(10) NOT NULL,
    Request_ID VARCHAR(10) NOT NULL,
    Unit_ID VARCHAR(10) NOT NULL,

    PRIMARY KEY (Staff_ID, Request_ID, Unit_ID),

    FOREIGN KEY (Staff_ID)
        REFERENCES Staff(Staff_ID),

    FOREIGN KEY (Request_ID)
        REFERENCES Blood_Request(Request_ID),

    FOREIGN KEY (Unit_ID)
        REFERENCES Blood_Unit(Unit_ID)
);


-- =========================================
-- INSERT SAMPLE DATA
-- =========================================


-- 1. BLOOD BANK

INSERT INTO Blood_Bank VALUES
('B001', 'City Blood Bank', 'Model Town, Lahore', '04211110001'),
('B002', 'Life Care Blood Bank', 'Johar Town, Lahore', '04211110002'),
('B003', 'Hope Blood Center', 'Gulberg, Lahore', '04211110003');


-- 2. DONOR

INSERT INTO Donor VALUES
('D001', 'Ali Ahmed', '2000-05-12', 'Male', 'A+'),
('D002', 'Fatima Noor', '1999-08-20', 'Female', 'O-'),
('D003', 'Hassan Raza', '2001-02-15', 'Male', 'B+'),
('D004', 'Ayesha Khan', '2002-11-10', 'Female', 'AB+'),
('D005', 'Usman Tariq', '1998-04-25', 'Male', 'A-'),
('D006', 'Zainab Malik', '2000-09-18', 'Female', 'O+'),
('D007', 'Hamza Shah', '1997-12-05', 'Male', 'B-'),
('D008', 'Mariam Iqbal', '2003-06-14', 'Female', 'AB-');


-- 3. STAFF

INSERT INTO Staff VALUES
('S001', 'Ahmed Saeed', 'Manager', NULL),
('S002', 'Sara Ali', 'Nurse', 'S001'),
('S003', 'Bilal Hassan', 'Lab Technician', 'S001'),
('S004', 'Hina Aslam', 'Nurse', 'S001'),
('S005', 'Usman Javed', 'Lab Technician', 'S001'),
('S006', 'Ayesha Malik', 'Receptionist', 'S001');


-- 4. RECIPIENT

INSERT INTO Recipient VALUES
('RCP001', 'Kashif Mehmood', '03001112221', 'O-'),
('RCP002', 'Sana Tariq', '03001112222', 'A+'),
('RCP003', 'Daniyal Ahmed', '03001112223', 'B+'),
('RCP004', 'Noor Fatima', '03001112224', 'AB+'),
('RCP005', 'Rida Aslam', '03001112225', 'A-'),
('RCP006', 'Ahmed Rauf', '03001112226', 'O+');


-- 5. HOSPITAL

INSERT INTO Hospital VALUES
('H001', 'City General Hospital', 'Jail Road, Lahore', '04211120001'),
('H002', 'Life Care Hospital', 'Johar Town, Lahore', '04211120002'),
('H003', 'National Medical Center', 'Gulberg, Lahore', '04211120003');


-- 6. DONATION

INSERT INTO Donation VALUES
('DN001', '2026-11-20', 450, 'D001'),
('DN002', '2026-11-22', 450, 'D002'),
('DN003', '2026-11-25', 450, 'D003'),
('DN004', '2026-12-01', 450, 'D004'),
('DN005', '2026-12-03', 450, 'D005'),
('DN006', '2026-12-05', 450, 'D006'),
('DN007', '2026-12-07', 450, 'D001'),
('DN008', '2026-12-09', 450, 'D003');


-- 7. DONOR PHONE

INSERT INTO Donor_Phone VALUES
('D001', '03001234561'),
('D001', '03211234561'),
('D002', '03001234562'),
('D003', '03001234563'),
('D003', '03211234563'),
('D004', '03001234564'),
('D005', '03001234565'),
('D006', '03001234566'),
('D007', '03001234567'),
('D008', '03001234568');


-- 8. STAFF PHONE

INSERT INTO Staff_Phone VALUES
('S001', '03009990001'),
('S001', '03219990001'),
('S002', '03009990002'),
('S003', '03009990003'),
('S004', '03009990004'),
('S005', '03009990005'),
('S006', '03009990006');


-- 9. VOLUNTARY DONOR

INSERT INTO Voluntary_Donor VALUES
('D001', 'VOL-001'),
('D002', 'VOL-002'),
('D004', 'VOL-003'),
('D006', 'VOL-004');


-- 10. REPLACEMENT DONOR

INSERT INTO Replacement_Donor VALUES
('D003', 'REF-DOC-001'),
('D005', 'REF-DOC-002'),
('D007', 'REF-DOC-003'),
('D008', 'REF-DOC-004');


-- 11. NURSE

INSERT INTO Nurse VALUES
('S002', 'BS Nursing'),
('S004', 'Diploma in Nursing');


-- 12. LAB TECHNICIAN

INSERT INTO Lab_Technician VALUES
('S003', 'Blood Group Testing'),
('S005', 'Blood Screening');


-- 13. MANAGER

INSERT INTO Manager VALUES
('S001', 'Blood Bank Administration');


-- 14. RECEPTION

INSERT INTO Reception VALUES
('S006');


-- =========================================
-- USERS
-- Login accounts will be created later
-- through backend using bcrypt password hashing.
-- =========================================


-- 15. BLOOD UNIT

INSERT INTO Blood_Unit VALUES
('U001', '2026-11-20', '2027-01-01', 450, 'Available', 'DN001', 'B001'),
('U002', '2026-11-22', '2027-01-03', 450, 'Issued', 'DN002', 'B001'),
('U003', '2026-11-25', '2027-01-06', 450, 'Issued', 'DN003', 'B002'),
('U004', '2026-12-01', '2027-01-12', 450, 'Reserved', 'DN004', 'B002'),
('U005', '2026-09-01', '2026-10-13', 450, 'Expired', 'DN005', 'B003'),
('U006', '2026-12-05', '2027-01-16', 450, 'Issued', 'DN006', 'B001'),
('U007', '2026-12-07', '2027-01-18', 450, 'Reserved', 'DN007', 'B002'),
('U008', '2026-12-09', '2027-01-20', 450, 'Available', 'DN008', 'B003');


-- 16. BLOOD REQUEST

INSERT INTO Blood_Request VALUES
('BR001', '2026-12-02', 'Fulfilled', 450, 'O-', 'RCP001', 'H001'),
('BR002', '2026-12-04', 'Pending', 450, 'A+', 'RCP002', 'H002'),
('BR003', '2026-12-05', 'Fulfilled', 450, 'B+', 'RCP003', 'H001'),
('BR004', '2026-12-07', 'Approved', 450, 'AB+', 'RCP004', 'H003'),
('BR005', '2026-12-08', 'Rejected', 450, 'A-', 'RCP005', 'H002'),
('BR006', '2026-12-10', 'Fulfilled', 450, 'O+', 'RCP006', 'H003');


-- 17. BLOOD TEST

INSERT INTO Blood_Test VALUES
('TST001', '2026-11-21', 'Blood Group Test', 'Passed', 'U001', 'S003'),
('TST002', '2026-11-23', 'Blood Screening', 'Passed', 'U002', 'S005'),
('TST003', '2026-11-26', 'Blood Group Test', 'Passed', 'U003', 'S003'),
('TST004', '2026-12-02', 'Blood Screening', 'Passed', 'U004', 'S005'),
('TST005', '2026-09-02', 'Blood Screening', 'Failed', 'U005', 'S003'),
('TST006', '2026-12-06', 'Blood Group Test', 'Passed', 'U006', 'S005'),
('TST007', '2026-12-08', 'Blood Screening', 'Passed', 'U007', 'S003'),
('TST008', '2026-12-10', 'Blood Group Test', 'Passed', 'U008', 'S005');


-- 18. TRANSFUSION

INSERT INTO Transfusion VALUES
('TR001', '2026-12-03', 'BR001'),
('TR002', '2026-12-06', 'BR003'),
('TR003', '2026-12-11', 'BR006');


-- 19. TRANSFUSION UNIT

INSERT INTO Transfusion_Unit VALUES
('TR001', 'U002', 450),
('TR002', 'U003', 450),
('TR003', 'U006', 450);


-- 20. ALLOCATES

INSERT INTO Allocates VALUES
('S002', 'BR001', 'U002'),
('S004', 'BR002', 'U007'),
('S002', 'BR003', 'U003'),
('S004', 'BR004', 'U004'),
('S002', 'BR006', 'U006');


-- =========================================
-- SAMPLE DATA INSERTION COMPLETE
-- =========================================

USE BloodDonationDB;















-- =====================================================
-- BLOOD DONATION MANAGEMENT SYSTEM
-- FRONTEND REQUIRED SUBQUERIES
-- DATABASE: BloodDonationDB
-- TOTAL: 8 SUBQUERIES
-- =====================================================

USE BloodDonationDB;


-- =====================================================
-- 1. DONORS WITH DONATION HISTORY
-- FRONTEND: DONOR HISTORY
-- =====================================================

SELECT *
FROM Donor
WHERE Donor_ID IN (
    SELECT Donor_ID
    FROM Donation
);


-- =====================================================
-- 2. DONORS WHO NEVER DONATED
-- FRONTEND: DONOR MANAGEMENT
-- =====================================================

SELECT *
FROM Donor D
WHERE NOT EXISTS (
    SELECT 1
    FROM Donation DN
    WHERE DN.Donor_ID = D.Donor_ID
);


-- =====================================================
-- 3. AVAILABLE BLOOD UNITS BY BLOOD GROUP
-- FRONTEND: BLOOD INVENTORY
-- =====================================================

SELECT *
FROM Blood_Unit BU
WHERE BU.Status = 'Available'
AND BU.Donation_ID IN (
    SELECT DN.Donation_ID
    FROM Donation DN
    JOIN Donor D
        ON DN.Donor_ID = D.Donor_ID
    WHERE D.Blood_Group = 'A+'
);


-- =====================================================
-- 4. BLOOD BANKS WITH AVAILABLE UNITS
-- FRONTEND: BLOOD BANK DASHBOARD
-- =====================================================

SELECT *
FROM Blood_Bank BB
WHERE EXISTS (
    SELECT 1
    FROM Blood_Unit BU
    WHERE BU.Bank_ID = BB.Bank_ID
    AND BU.Status = 'Available'
);


-- =====================================================
-- 5. BLOOD REQUESTS ABOVE AVERAGE QUANTITY
-- FRONTEND: BLOOD REQUEST REPORTS
-- =====================================================

SELECT *
FROM Blood_Request
WHERE Quantity > (
    SELECT AVG(Quantity)
    FROM Blood_Request
);


-- =====================================================
-- 6. BLOOD UNITS WITH PASSED TESTS
-- FRONTEND: TESTED BLOOD INVENTORY
-- =====================================================

SELECT *
FROM Blood_Unit BU
WHERE EXISTS (
    SELECT 1
    FROM Blood_Test BT
    WHERE BT.Unit_ID = BU.Unit_ID
    AND BT.Result = 'Passed'
);


-- =====================================================
-- 7. DONORS WITH ABOVE-AVERAGE DONATION QUANTITY
-- FRONTEND: DONOR PERFORMANCE REPORT
-- =====================================================

SELECT
    D.Donor_ID,
    D.Name,
    SUM(DN.Quantity) AS Total_Donated
FROM Donor D
JOIN Donation DN
    ON D.Donor_ID = DN.Donor_ID
GROUP BY
    D.Donor_ID,
    D.Name
HAVING SUM(DN.Quantity) > (
    SELECT AVG(Total_Quantity)
    FROM (
        SELECT SUM(Quantity) AS Total_Quantity
        FROM Donation
        GROUP BY Donor_ID
    ) AS DonorTotals
);


-- =====================================================
-- 8. TRANSFUSIONS WITH RECIPIENT DETAILS
-- FRONTEND: TRANSFUSION REPORTS
-- =====================================================

SELECT *
FROM Transfusion T
WHERE T.Request_ID IN (
    SELECT BR.Request_ID
    FROM Blood_Request BR
    WHERE BR.Recipient_ID IN (
        SELECT Recipient_ID
        FROM Recipient
    )
);


-- =====================================================
-- END OF SUBQUERIES
-- =====================================================

















-- =========================================
-- 1. DONOR DONATION HISTORY
-- =========================================

CREATE OR REPLACE VIEW vw_Donor_Donation_History AS
SELECT
    D.Donor_ID,
    D.Name AS Donor_Name,
    D.Blood_Group,
    D.Gender,
    DN.Donation_ID,
    DN.Donation_Date,
    DN.Quantity
FROM Donor D
LEFT JOIN Donation DN
    ON D.Donor_ID = DN.Donor_ID;


-- =========================================
-- 2. STAFF DETAILS
-- =========================================

CREATE OR REPLACE VIEW vw_Staff_Details AS
SELECT
    S.Staff_ID,
    S.Name AS Staff_Name,
    S.Role,
    S.Supervisor_ID,
    SP.Name AS Supervisor_Name,
    N.Qualification,
    LT.Lab_Specialty,
    M.Department
FROM Staff S
LEFT JOIN Staff SP
    ON S.Supervisor_ID = SP.Staff_ID
LEFT JOIN Nurse N
    ON S.Staff_ID = N.Staff_ID
LEFT JOIN Lab_Technician LT
    ON S.Staff_ID = LT.Staff_ID
LEFT JOIN Manager M
    ON S.Staff_ID = M.Staff_ID;


-- =========================================
-- 3. BLOOD INVENTORY
-- =========================================

CREATE OR REPLACE VIEW vw_Blood_Inventory AS
SELECT
    BU.Unit_ID,
    D.Donor_ID,
    D.Name AS Donor_Name,
    D.Blood_Group,
    BU.Collection_Date,
    BU.Expiry_Date,
    BU.Volume_ml,
    BU.Status,
    BB.Bank_ID,
    BB.Name AS Blood_Bank_Name,
    BB.Address AS Bank_Address
FROM Blood_Unit BU
JOIN Donation DN
    ON BU.Donation_ID = DN.Donation_ID
JOIN Donor D
    ON DN.Donor_ID = D.Donor_ID
JOIN Blood_Bank BB
    ON BU.Bank_ID = BB.Bank_ID;


-- =========================================
-- 4. BLOOD REQUEST DETAILS
-- =========================================

CREATE OR REPLACE VIEW vw_Blood_Request_Details AS
SELECT
    BR.Request_ID,
    BR.Request_Date,
    BR.Status,
    BR.Quantity,
    BR.Blood_Group,
    R.Recipient_ID,
    R.Name AS Recipient_Name,
    R.Phone AS Recipient_Phone,
    H.Hospital_ID,
    H.Hospital_Name,
    H.Address AS Hospital_Address
FROM Blood_Request BR
JOIN Recipient R
    ON BR.Recipient_ID = R.Recipient_ID
JOIN Hospital H
    ON BR.Hospital_ID = H.Hospital_ID;


-- =========================================
-- 5. BLOOD TEST DETAILS
-- =========================================

CREATE OR REPLACE VIEW vw_Blood_Test_Details AS
SELECT
    BT.Test_ID,
    BT.Test_Date,
    BT.Test_Type,
    BT.Result,
    BU.Unit_ID,
    S.Staff_ID AS Technician_ID,
    S.Name AS Technician_Name,
    LT.Lab_Specialty
FROM Blood_Test BT
JOIN Blood_Unit BU
    ON BT.Unit_ID = BU.Unit_ID
JOIN Lab_Technician LT
    ON BT.Staff_ID = LT.Staff_ID
JOIN Staff S
    ON LT.Staff_ID = S.Staff_ID;


-- =========================================
-- 6. TRANSFUSION DETAILS
-- =========================================

CREATE OR REPLACE VIEW vw_Transfusion_Details AS
SELECT
    T.Transfusion_ID,
    T.Transfusion_Date,
    BR.Request_ID,
    BR.Blood_Group,
    R.Recipient_ID,
    R.Name AS Recipient_Name,
    H.Hospital_Name,
    TU.Unit_ID,
    TU.Quantity_ml,
    BU.Status AS Unit_Status
FROM Transfusion T
JOIN Blood_Request BR
    ON T.Request_ID = BR.Request_ID
JOIN Recipient R
    ON BR.Recipient_ID = R.Recipient_ID
JOIN Hospital H
    ON BR.Hospital_ID = H.Hospital_ID
LEFT JOIN Transfusion_Unit TU
    ON T.Transfusion_ID = TU.Transfusion_ID
LEFT JOIN Blood_Unit BU
    ON TU.Unit_ID = BU.Unit_ID;


-- VERIFY VIEWS

SHOW FULL TABLES
WHERE Table_type = 'VIEW';



USE BloodDonationDB;


-- =========================================
-- 1. SEARCH DONORS
-- =========================================

DROP PROCEDURE IF EXISTS sp_SearchDonors;

DELIMITER $$

CREATE PROCEDURE sp_SearchDonors(
    IN p_Blood_Group VARCHAR(3),
    IN p_Name VARCHAR(100)
)
BEGIN
    SELECT
        Donor_ID,
        Name,
        DOB,
        Gender,
        Blood_Group
    FROM Donor
    WHERE
        (p_Blood_Group IS NULL OR Blood_Group = p_Blood_Group)
        AND
        (p_Name IS NULL OR Name LIKE CONCAT('%', p_Name, '%'));
END$$

DELIMITER ;


-- =========================================
-- 2. SEARCH BLOOD INVENTORY
-- =========================================

DROP PROCEDURE IF EXISTS sp_GetBloodInventory;

DELIMITER $$

CREATE PROCEDURE sp_GetBloodInventory(
    IN p_Blood_Group VARCHAR(3),
    IN p_Status VARCHAR(30),
    IN p_Bank_ID VARCHAR(10)
)
BEGIN
    SELECT
        BU.Unit_ID,
        D.Blood_Group,
        BU.Volume_ml,
        BU.Status,
        BU.Collection_Date,
        BU.Expiry_Date,
        BB.Name AS Blood_Bank_Name
    FROM Blood_Unit BU
    JOIN Donation DN
        ON BU.Donation_ID = DN.Donation_ID
    JOIN Donor D
        ON DN.Donor_ID = D.Donor_ID
    JOIN Blood_Bank BB
        ON BU.Bank_ID = BB.Bank_ID
    WHERE
        (p_Blood_Group IS NULL OR D.Blood_Group = p_Blood_Group)
        AND
        (p_Status IS NULL OR BU.Status = p_Status)
        AND
        (p_Bank_ID IS NULL OR BU.Bank_ID = p_Bank_ID);
END$$

DELIMITER ;


-- =========================================
-- 3. UPDATE BLOOD REQUEST STATUS
-- =========================================

DROP PROCEDURE IF EXISTS sp_UpdateRequestStatus;

DELIMITER $$

CREATE PROCEDURE sp_UpdateRequestStatus(
    IN p_Request_ID VARCHAR(10),
    IN p_Status VARCHAR(30)
)
BEGIN
    DECLARE v_Count INT;

    IF p_Status IS NULL OR p_Status NOT IN (
        'Pending',
        'Approved',
        'Rejected',
        'Fulfilled',
        'Cancelled'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid request status';
    END IF;

    SELECT COUNT(*)
    INTO v_Count
    FROM Blood_Request
    WHERE Request_ID = p_Request_ID;

    IF v_Count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Request ID does not exist';
    END IF;

    UPDATE Blood_Request
    SET Status = p_Status
    WHERE Request_ID = p_Request_ID;
END$$

DELIMITER ;


-- =========================================
-- 4. WEEKLY DONATION REPORT
-- =========================================

DROP PROCEDURE IF EXISTS sp_WeeklyDonationReport;

DELIMITER $$

CREATE PROCEDURE sp_WeeklyDonationReport(
    IN p_StartDate DATE,
    IN p_EndDate DATE
)
BEGIN
    SELECT
        YEARWEEK(Donation_Date, 1) AS Year_Week,
        COUNT(Donation_ID) AS Total_Donations,
        SUM(Quantity) AS Total_Quantity_ml
    FROM Donation
    WHERE Donation_Date BETWEEN p_StartDate AND p_EndDate
    GROUP BY YEARWEEK(Donation_Date, 1)
    ORDER BY Year_Week;
END$$

DELIMITER ;


-- =========================================
-- 5. MONTHLY DONATION REPORT
-- =========================================

DROP PROCEDURE IF EXISTS sp_MonthlyDonationReport;

DELIMITER $$

CREATE PROCEDURE sp_MonthlyDonationReport(
    IN p_StartDate DATE,
    IN p_EndDate DATE
)
BEGIN
    SELECT
        DATE_FORMAT(Donation_Date, '%Y-%m') AS Donation_Month,
        COUNT(Donation_ID) AS Total_Donations,
        SUM(Quantity) AS Total_Quantity_ml
    FROM Donation
    WHERE Donation_Date BETWEEN p_StartDate AND p_EndDate
    GROUP BY DATE_FORMAT(Donation_Date, '%Y-%m')
    ORDER BY Donation_Month;
END$$

DELIMITER ;


-- =========================================
-- 6. TRANSFUSION REPORT
-- =========================================

DROP PROCEDURE IF EXISTS sp_TransfusionReport;

DELIMITER $$

CREATE PROCEDURE sp_TransfusionReport(
    IN p_StartDate DATE,
    IN p_EndDate DATE
)
BEGIN
    SELECT
        T.Transfusion_ID,
        T.Transfusion_Date,
        BR.Request_ID,
        R.Name AS Recipient_Name,
        H.Hospital_Name,
        COUNT(TU.Unit_ID) AS Total_Units,
        COALESCE(SUM(TU.Quantity_ml), 0) AS Total_Transfused_ml
    FROM Transfusion T
    JOIN Blood_Request BR
        ON T.Request_ID = BR.Request_ID
    JOIN Recipient R
        ON BR.Recipient_ID = R.Recipient_ID
    JOIN Hospital H
        ON BR.Hospital_ID = H.Hospital_ID
    LEFT JOIN Transfusion_Unit TU
        ON T.Transfusion_ID = TU.Transfusion_ID
    WHERE T.Transfusion_Date BETWEEN p_StartDate AND p_EndDate
    GROUP BY
        T.Transfusion_ID,
        T.Transfusion_Date,
        BR.Request_ID,
        R.Name,
        H.Hospital_Name
    ORDER BY T.Transfusion_Date;
END$$

DELIMITER ;


-- =========================================
-- 7. PASSWORD STRENGTH (LOGIN SECURITY)
-- Called before creating Users rows (register / staff onboard)
-- =========================================

DROP PROCEDURE IF EXISTS sp_ValidatePasswordStrength;

DELIMITER $$

CREATE PROCEDURE sp_ValidatePasswordStrength(
    IN p_Password VARCHAR(255)
)
BEGIN
    IF p_Password IS NULL OR CHAR_LENGTH(p_Password) < 8 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Password must be at least 8 characters.';
    END IF;

    IF p_Password NOT REGEXP '[[:upper:]]' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Password must include an uppercase letter (A-Z).';
    END IF;

    IF p_Password NOT REGEXP '[[:lower:]]' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Password must include a lowercase letter (a-z).';
    END IF;

    IF p_Password NOT REGEXP '[[:digit:]]' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Password must include a number (0-9).';
    END IF;

    IF p_Password NOT REGEXP '[^A-Za-z0-9]' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Password must include a special character (e.g. @ # !).';
    END IF;

    SELECT
        'OK' AS Status,
        'Password meets SQL security rules.' AS Message;
END$$

DELIMITER ;


USE BloodDonationDB;

SELECT DATABASE();

SHOW TABLES;

SHOW PROCEDURE STATUS
WHERE Db = 'BloodDonationDB';
SHOW TABLES;
DESCRIBE Users;
SELECT * FROM Users;

SELECT Staff_ID, Name, Role
FROM Staff;

SELECT Staff_ID, Name, Role
FROM Staff
WHERE LOWER(Role) LIKE '%nurse%';
SELECT Staff_ID, Name, Role
FROM Staff
WHERE LOWER(Role) LIKE '%lab%';
SELECT Staff_ID, Name, Role
FROM Staff
WHERE LOWER(Role) LIKE '%reception%';



SELECT User_ID, Username, Role, Staff_ID, Is_Active
FROM Users
ORDER BY User_ID;