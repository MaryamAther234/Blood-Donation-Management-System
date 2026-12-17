-- Password security rules enforced in MySQL (run this once on BloodDonationDB).
-- Backend calls: CALL sp_ValidatePasswordStrength('SomePassword1!');
-- before hashing and inserting into Users.

USE BloodDonationDB;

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

-- Quick checks (optional):
-- CALL sp_ValidatePasswordStrength('weak');           -- should fail
-- CALL sp_ValidatePasswordStrength('Manager@123');    -- should pass
