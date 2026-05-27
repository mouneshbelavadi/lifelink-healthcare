const db = require('../config/db');

class Donor {
    static async getAll() {
        const query = `
            SELECT d.*, h.hospital_name 
            FROM Donors d 
            LEFT JOIN Hospitals h ON d.hospital_id = h.hospital_id
        `;
        const [rows] = await db.query(query);
        return rows;
    }

    static async create(donorData) {
        const data = { ...donorData };
        if (data.hospital_id === '') data.hospital_id = null;
        const query = `INSERT INTO Donors SET ?`;
        const [result] = await db.query(query, [data]);
        return result;
    }

    static async update(id, donorData) {
        const data = { ...donorData };
        if (data.hospital_id === '') data.hospital_id = null;
        const query = `UPDATE Donors SET ? WHERE donor_id = ?`;
        const [result] = await db.query(query, [data, id]);
        return result;
    }

    static async delete(id) {
        const query = `DELETE FROM Donors WHERE donor_id = ?`;
        const [result] = await db.query(query, [id]);
        return result;
    }

    static async getEmergencyDonors(city, organType) {
        let query = `
            SELECT d.*, h.hospital_name 
            FROM Donors d 
            LEFT JOIN Hospitals h ON d.hospital_id = h.hospital_id
            WHERE d.availability = 'Available' AND LOWER(d.city) LIKE LOWER(?)
        `;
        const params = [`%${city}%`];
        if (organType) {
            query += ` AND LOWER(d.organ_type) = LOWER(?)`;
            params.push(organType);
        }
        const [rows] = await db.query(query, params);
        return rows;
    }
}

module.exports = Donor;
