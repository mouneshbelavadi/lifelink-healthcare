const Hospital = require('../models/hospitalModel');

const getHospitals = async (req, res) => {
    try {
        const hospitals = await Hospital.getAll();
        res.json(hospitals);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createHospital = async (req, res) => {
    try {
        const result = await Hospital.create(req.body);
        res.status(201).json({ message: 'Hospital created successfully', hospital_id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getHospitals, createHospital };
