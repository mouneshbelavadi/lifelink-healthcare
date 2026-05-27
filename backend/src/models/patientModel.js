const db = require('../config/db');

class Patient {
    static async getAll() {
        const query = `
            SELECT p.*, h.hospital_name 
            FROM Patients p 
            LEFT JOIN Hospitals h ON p.hospital_id = h.hospital_id
        `;
        const [rows] = await db.query(query);
        return rows;
    }

    static async create(patientData) {
        const data = { ...patientData };
        if (data.hospital_id === '') data.hospital_id = null;
        const query = `INSERT INTO Patients SET ?`;
        const [result] = await db.query(query, [data]);
        return result;
    }

    static async update(id, patientData) {
        const data = { ...patientData };
        if (data.hospital_id === '') data.hospital_id = null;
        const query = `UPDATE Patients SET ? WHERE patient_id = ?`;
        const [result] = await db.query(query, [data, id]);
        return result;
    }

    static async delete(id) {
        const query = `DELETE FROM Patients WHERE patient_id = ?`;
        const [result] = await db.query(query, [id]);
        return result;
    }
}

module.exports = Patient;
