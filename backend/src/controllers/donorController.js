const Donor = require('../models/donorModel');
const { broadcast } = require('../websocket/wsServer');

const getDonors = async (req, res) => {
    try {
        const donors = await Donor.getAll();
        res.json(donors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createDonor = async (req, res) => {
    try {
        const result = await Donor.create(req.body);
        
        broadcast({
            type: 'new_donor',
            message: `New donor added: ${req.body.donor_name} with organ ${req.body.organ_type}`
        });

        res.status(201).json({ message: 'Donor created successfully', donor_id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateDonor = async (req, res) => {
    try {
        await Donor.update(req.params.id, req.body);
        res.json({ message: 'Donor updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteDonor = async (req, res) => {
    try {
        await Donor.delete(req.params.id);
        res.json({ message: 'Donor deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getEmergencyDonors = async (req, res) => {
    try {
        const { city, organ_type } = req.query;
        if (!city) {
            return res.status(400).json({ message: 'City parameter is required' });
        }
        const donors = await Donor.getEmergencyDonors(city, organ_type);
        res.json(donors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getDonors, createDonor, updateDonor, deleteDonor, getEmergencyDonors };
