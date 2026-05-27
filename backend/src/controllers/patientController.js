const Patient = require('../models/patientModel');
const db = require('../config/db');
const { broadcast } = require('../websocket/wsServer');

const getPatients = async (req, res) => {
    try {
        const patients = await Patient.getAll();
        res.json(patients);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createPatient = async (req, res) => {
    try {
        const result = await Patient.create(req.body);
        
        if (req.body.urgency_level === 5) {
            broadcast({
                type: 'critical_patient',
                message: `Patient ${req.body.patient_name} added with urgency 5`
            });
        }

        res.status(201).json({ message: 'Patient created successfully', patient_id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updatePatient = async (req, res) => {
    try {
        await Patient.update(req.params.id, req.body);
        res.json({ message: 'Patient updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deletePatient = async (req, res) => {
    try {
        await Patient.delete(req.params.id);
        res.json({ message: 'Patient deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getPatientQueue = async (req, res) => {
    try {
        const organ = req.params.organ;
        const query = `
            SELECT patient_id, patient_name, blood_group, urgency_level, city, waiting_since,
            DATEDIFF(CURRENT_DATE, waiting_since) AS days_waiting,
            (urgency_level * 10) + DATEDIFF(CURRENT_DATE, waiting_since) AS priority_score
            FROM Patients WHERE status='Waiting' AND required_organ=?
            ORDER BY priority_score DESC;
        `;
        const [rows] = await db.query(query, [organ]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getPatients, createPatient, updatePatient, deletePatient, getPatientQueue };
