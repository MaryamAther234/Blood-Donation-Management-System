// One-time install of sp_ValidatePasswordStrength into MySQL.
// Usage: node scripts/installPasswordProcedure.js

require('dotenv').config()
const mysql = require('mysql2/promise')

const createSql = `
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
END
`

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
  })

  await conn.query('DROP PROCEDURE IF EXISTS sp_ValidatePasswordStrength')
  await conn.query(createSql)

  try {
    await conn.query("CALL sp_ValidatePasswordStrength('weak')")
    console.log('Unexpected: weak password was accepted')
  } catch (err) {
    console.log('weak rejected OK:', err.sqlMessage)
  }

  const [ok] = await conn.query("CALL sp_ValidatePasswordStrength('Manager@123')")
  console.log('strong accepted OK:', ok[0])

  await conn.end()
  console.log('Procedure installed.')
}

main().catch((err) => {
  console.error('Install failed:', err.code || '', err.message)
  process.exit(1)
})
