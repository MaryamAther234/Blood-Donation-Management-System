
const express = require('express');
const db = require('../config/db');

function createCrudRouter(table, primaryKeys, columns) {
    const router = express.Router();

    const keyPath = '/' + primaryKeys.map(key => ':' + key).join('/');

    const getWhere = (req) => {
        return primaryKeys.map(key => `${key} = ?`).join(' AND ');
    };

    const getValues = (req) => {
        return primaryKeys.map(key => req.params[key]);
    };

    // GET ALL RECORDS
    router.get('/', (req, res) => {
        db.query(`SELECT * FROM ${table}`, (err, result) => {
            if (err) return res.status(500).send(err.message);
            res.json(result);
        });
    });

    // GET ONE RECORD
    router.get(keyPath, (req, res) => {
        const sql = `SELECT * FROM ${table} WHERE ${getWhere(req)}`;

        db.query(sql, getValues(req), (err, result) => {
            if (err) return res.status(500).send(err.message);

            if (result.length === 0) {
                return res.status(404).send('Record not found!');
            }

            res.json(result[0]);
        });
    });

    // INSERT RECORD
    router.post('/', (req, res) => {
        const values = columns.map(column => req.body[column]);

        const sql = `
            INSERT INTO ${table} (${columns.join(', ')})
            VALUES (${columns.map(() => '?').join(', ')})
        `;

        db.query(sql, values, (err, result) => {
            if (err) return res.status(500).send(err.message);

            res.status(201).send('Record inserted successfully!');
        });
    });

    // UPDATE RECORD
    if (columns.some(column => !primaryKeys.includes(column))) {
        const updateColumns = columns.filter(
            column => !primaryKeys.includes(column)
        );

        router.put(keyPath, (req, res) => {
            const values = updateColumns.map(column => req.body[column]);

            const sql = `
                UPDATE ${table}
                SET ${updateColumns.map(column => `${column} = ?`).join(', ')}
                WHERE ${getWhere(req)}
            `;

            db.query(sql, [...values, ...getValues(req)], (err, result) => {
                if (err) return res.status(500).send(err.message);

                if (result.affectedRows === 0) {
                    return res.status(404).send('Record not found or unchanged!');
                }

                res.send('Record updated successfully!');
            });
        });
    }

    // DELETE RECORD
    router.delete(keyPath, (req, res) => {
        const sql = `DELETE FROM ${table} WHERE ${getWhere(req)}`;

        db.query(sql, getValues(req), (err, result) => {
            if (err) return res.status(500).send(err.message);

            if (result.affectedRows === 0) {
                return res.status(404).send('Record not found!');
            }

            res.send('Record deleted successfully!');
        });
    });

    return router;
}

module.exports = createCrudRouter;
