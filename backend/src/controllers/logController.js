const db = require('../config/db');

const getLogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const query =
            'SELECT * FROM Audit_Logs ORDER BY changed_at DESC LIMIT ? OFFSET ?';

        const [rows] = await db.query(query, [limit, offset]);

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getLogs };