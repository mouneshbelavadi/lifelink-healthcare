const db = require('../config/db');
const { broadcast } = require('../websocket/wsServer');

const getMatches = async (req, res) => {
    try {
        const patientId = req.params.patient_id;
        const query = `
            SELECT d.donor_id, d.donor_name, d.blood_group AS donor_blood, d.organ_type, d.city AS donor_city, d.age,
            h.hospital_name, p.patient_name, p.blood_group AS patient_blood, p.city AS patient_city, p.urgency_level,
            CASE WHEN d.city = p.city THEN 95.00 ELSE 85.00 END AS compatibility_score,
            CASE d.organ_type WHEN 'Heart' THEN 6 WHEN 'Lungs' THEN 8 WHEN 'Liver' THEN 24 WHEN 'Kidney' THEN 36 ELSE 24 END AS viability_hours
            FROM Donors d
            INNER JOIN Blood_Compatibility bc ON d.blood_group = bc.donor_blood
            INNER JOIN Patients p ON bc.recipient_blood = p.blood_group
            LEFT JOIN Hospitals h ON d.hospital_id = h.hospital_id
            WHERE p.patient_id = ? AND d.organ_type = p.required_organ AND d.availability = 'Available'
            ORDER BY compatibility_score DESC, d.created_at ASC LIMIT 5;
        `;
        const [rows] = await db.query(query, [patientId]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const confirmMatch = async (req, res) => {
    try {
        const { patient_id, donor_id, match_score, viability_hours } = req.body;

        const [patientRows] = await db.query('SELECT patient_name FROM Patients WHERE patient_id = ?', [patient_id]);
        const patientName = patientRows[0]?.patient_name || 'Unknown Patient';

        await db.query(
            "CALL sp_confirm_match(?, ?, ?, ?)",
            [patient_id, donor_id, match_score, viability_hours]
        );

        broadcast({
            type: 'match_found',
            message: `Match confirmed for ${patientName}`
        });

        res.json({
            message: 'Match confirmed successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Transaction failed, rolled back successfully' });
    }
};

module.exports = { getMatches, confirmMatch };
