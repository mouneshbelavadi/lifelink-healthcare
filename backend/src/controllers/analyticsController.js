const db = require('../config/db');

const getAnalytics = async (req, res) => {
    const result = {
        totalDonors: 0,
        totalPatients: 0,
        totalMatches: 0,
        criticalPatients: 0,
        organSupplyDemand: [],
        hospitalLeaderboard: [],
        patientStatusBreakdown: { Waiting: 0, Matched: 0, Transplanted: 0 },
        organDemand: [],
        donorAvailability: [],
        bloodGroupStats: []
    };

    try {
        const [donorRows] = await db.query("SELECT COUNT(*) AS total FROM Donors");
        result.totalDonors = donorRows[0].total || 0;
    } catch (e) { console.error('Error fetching totalDonors', e.message); }

    try {
        const [patientRows] = await db.query("SELECT COUNT(*) AS total FROM Patients");
        result.totalPatients = patientRows[0].total || 0;
    } catch (e) { console.error('Error fetching totalPatients', e.message); }

    try {
        const [matchRows] = await db.query("SELECT COUNT(*) AS total FROM Matches");
        result.totalMatches = matchRows[0].total || 0;
    } catch (e) { console.error('Error fetching totalMatches', e.message); }

    try {
        const [criticalRows] = await db.query("SELECT COUNT(*) AS total FROM Patients WHERE urgency_level = 5 AND status = 'Waiting'");
        result.criticalPatients = criticalRows[0].total || 0;
    } catch (e) { console.error('Error fetching criticalPatients', e.message); }

    try {
        const organQuery = `
            SELECT 
                organ_type,
                SUM(supply) as supply,
                SUM(demand) as demand
            FROM (
                SELECT organ_type, 1 AS supply, 0 AS demand FROM Donors WHERE availability = 'Available'
                UNION ALL
                SELECT required_organ as organ_type, 0 AS supply, 1 AS demand FROM Patients WHERE status = 'Waiting'
            ) AS combined
            GROUP BY organ_type
        `;
        const [organSupplyDemand] = await db.query(organQuery);
        result.organSupplyDemand = organSupplyDemand || [];
    } catch (e) { console.error('Error fetching organSupplyDemand', e.message); }

    try {
        const hospitalQuery = `
            SELECT h.hospital_name, COUNT(m.match_id) AS match_count
            FROM Hospitals h
            LEFT JOIN Donors d ON h.hospital_id = d.hospital_id
            JOIN Matches m ON d.donor_id = m.donor_id
            GROUP BY h.hospital_id, h.hospital_name
            ORDER BY match_count DESC
        `;
        const [hospitalLeaderboard] = await db.query(hospitalQuery);
        result.hospitalLeaderboard = hospitalLeaderboard || [];
    } catch (e) { console.error('Error fetching hospitalLeaderboard', e.message); }

    try {
        const [statusRows] = await db.query("SELECT status, COUNT(*) as count FROM Patients GROUP BY status");
        statusRows.forEach(row => {
            result.patientStatusBreakdown[row.status] = row.count;
        });
    } catch (e) { console.error('Error fetching patientStatusBreakdown', e.message); }

    try {
        const [organDemandRows] = await db.query("SELECT required_organ as organ, COUNT(*) as count FROM Patients GROUP BY required_organ");
        result.organDemand = organDemandRows || [];
    } catch (e) { console.error('Error fetching organDemand', e.message); }

    try {
        const [donorAvailRows] = await db.query("SELECT availability, COUNT(*) as count FROM Donors GROUP BY availability");
        result.donorAvailability = donorAvailRows || [];
    } catch (e) { console.error('Error fetching donorAvailability', e.message); }

    try {
        const [bloodGroupRows] = await db.query("SELECT blood_group, COUNT(*) as count FROM Donors GROUP BY blood_group");
        result.bloodGroupStats = bloodGroupRows || [];
    } catch (e) { console.error('Error fetching bloodGroupStats', e.message); }

    console.log('[Analytics]', result);
    res.json(result);
};

module.exports = { getAnalytics };
