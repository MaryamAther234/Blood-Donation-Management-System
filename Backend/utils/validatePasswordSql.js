// Runs MySQL procedure sp_ValidatePasswordStrength before we hash + store a password.
// Rules live in SQL (LENGTH / REGEXP). SIGNAL 45000 -> clean 400 via dbError.

function validatePasswordWithSql(dbOrConn, password) {
    return new Promise((resolve, reject) => {
        dbOrConn.query(
            'CALL sp_ValidatePasswordStrength(?)',
            [password],
            (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }
        );
    });
}

module.exports = validatePasswordWithSql;
