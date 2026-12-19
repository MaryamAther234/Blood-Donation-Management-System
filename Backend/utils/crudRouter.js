const express = require('express');
const db = require('../config/db');
const sendDbError = require('./dbError');
const { rejectInvalid } = require('./validate');

// Empty text boxes arrive as "" - store them as NULL so optional columns
// stay empty and required columns are rejected by the NOT NULL rule.
const clean = (value) => (value === '' ? null : value);

function createCrudRouter(table, primaryKeys, columns) {
    const router = express.Router();

    const keyPath = '/' + primaryKeys.map(key => ':' + key).join('/');

    const getWhere = () => {
        return primaryKeys.map(key => `${key} = ?`).join(' AND ');
    };

    const getValues = (req) => {
        return primaryKeys.map(key => req.params[key]);
    };

    // GET ALL RECORDS
    // Optional SQL search (backward compatible):
    //   ?q=text     -> LIKE across known columns
    //   ?Column=val -> exact match on a known column (whitelist only)
    // No query params -> same as before: SELECT *
    router.get('/', (req, res) => {
        const where = [];
        const values = [];

        columns.forEach((column) => {
            const value = req.query[column];
            if (value !== undefined && value !== null && value !== '') {
                where.push(`${column} = ?`);
                values.push(value);
            }
        });

        const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        if (q) {
            const likeParts = columns.map(
                (column) => `CAST(${column} AS CHAR) LIKE ?`
            );
            where.push(`(${likeParts.join(' OR ')})`);
            columns.forEach(() => values.push(`%${q}%`));
        }

        let sql = `SELECT * FROM ${table}`;
        if (where.length > 0) {
            sql += ` WHERE ${where.join(' AND ')}`;
        }

        db.query(sql, values, (err, result) => {
            if (err) return sendDbError(res, err);
            res.json(result);
        });
    });

    // GET ONE RECORD
    router.get(keyPath, (req, res) => {
        const sql = `SELECT * FROM ${table} WHERE ${getWhere()}`;

        db.query(sql, getValues(req), (err, result) => {
            if (err) return sendDbError(res, err);

            if (result.length === 0) {
                return res.status(404).json({ message: 'Record not found!' });
            }

            res.json(result[0]);
        });
    });

    // INSERT RECORD
    router.post('/', (req, res) => {
        // req.body is undefined in Express 5 when no JSON body was sent
        const body = req.body || {};

        const missingKeys = primaryKeys.filter(
            key => body[key] === undefined || body[key] === null || body[key] === ''
        );
        if (missingKeys.length > 0) {
            return res.status(400).json({
                message: `Missing required field(s): ${missingKeys.join(', ')}`
            });
        }

        // format rules of this table (names, phones, dates, quantities...)
        if (rejectInvalid(res, table, body)) return;

        const values = columns.map(column => clean(body[column]));

        const sql = `
            INSERT INTO ${table} (${columns.join(', ')})
            VALUES (${columns.map(() => '?').join(', ')})
        `;

        db.query(sql, values, (err, result) => {
            if (err) return sendDbError(res, err);

            res.status(201).send('Record inserted successfully!');
        });
    });

    // UPDATE RECORD
    if (columns.some(column => !primaryKeys.includes(column))) {
        const updateColumns = columns.filter(
            column => !primaryKeys.includes(column)
        );

        router.put(keyPath, (req, res) => {
            const body = req.body || {};

            // Only update the fields that were actually sent,
            // so a partial request cannot wipe other columns to NULL.
            const sentColumns = updateColumns.filter(
                column => body[column] !== undefined
            );

            if (sentColumns.length === 0) {
                return res.status(400).json({
                    message: `Nothing to update. Send at least one of: ${updateColumns.join(', ')}`
                });
            }

            if (rejectInvalid(res, table, body)) return;

            const values = sentColumns.map(column => clean(body[column]));

            const sql = `
                UPDATE ${table}
                SET ${sentColumns.map(column => `${column} = ?`).join(', ')}
                WHERE ${getWhere()}
            `;

            db.query(sql, [...values, ...getValues(req)], (err, result) => {
                if (err) return sendDbError(res, err);

                if (result.affectedRows === 0) {
                    return res.status(404).json({ message: 'Record not found!' });
                }

                res.send('Record updated successfully!');
            });
        });
    }

    // DELETE RECORD
    router.delete(keyPath, (req, res) => {
        const sql = `DELETE FROM ${table} WHERE ${getWhere()}`;

        db.query(sql, getValues(req), (err, result) => {
            if (err) return sendDbError(res, err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Record not found!' });
            }

            res.send('Record deleted successfully!');
        });
    });

    return router;
}

module.exports = createCrudRouter;
