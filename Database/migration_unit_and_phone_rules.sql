-- =========================================================
-- MIGRATION: adds the new rules to an EXISTING BloodDonationDB
-- without dropping your data.
--   mysql -u root -p < Database/migration_unit_and_phone_rules.sql
-- (A fresh load of Blood_Donation.sql already includes these rules.)
-- =========================================================

USE BloodDonationDB;

-- 1) Existing rows must obey the rules before they can be added.
--    Shows rows that would block the ALTERs below (should return nothing):
SELECT Unit_ID, Collection_Date, Expiry_Date, Volume_ml
FROM Blood_Unit
WHERE Expiry_Date > DATE_ADD(Collection_Date, INTERVAL 42 DAY)
   OR MOD(Volume_ml, 450) <> 0;

SELECT Recipient_ID, Phone
FROM Recipient
WHERE Phone NOT REGEXP '^0[0-9]{10}$';

--    Sample unit U005 had a 90-day shelf life: cap it at 42 days.
UPDATE Blood_Unit
SET Expiry_Date = DATE_ADD(Collection_Date, INTERVAL 42 DAY)
WHERE Expiry_Date > DATE_ADD(Collection_Date, INTERVAL 42 DAY);

-- 2) New CHECK constraints
ALTER TABLE Blood_Unit
    ADD CONSTRAINT chk_unit_shelf_life
        CHECK (Expiry_Date <= DATE_ADD(Collection_Date, INTERVAL 42 DAY)),
    ADD CONSTRAINT chk_unit_volume
        CHECK (Volume_ml > 0 AND MOD(Volume_ml, 450) = 0);

ALTER TABLE Recipient
    ADD CONSTRAINT chk_recipient_phone
        CHECK (Phone REGEXP '^0[0-9]{10}$');
