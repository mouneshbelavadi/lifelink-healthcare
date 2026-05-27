const db = require('../config/db');

class Hospital {
    static async getAll() {
        const query = `SELECT * FROM Hospitals`;
        const [rows] = await db.query(query);
        return rows;
    }

    static async create(hospitalData) {
        const query = `INSERT INTO Hospitals SET ?`;
        const [result] = await db.query(query, [hospitalData]);
        return result;
    }
}

module.exports = Hospital;
