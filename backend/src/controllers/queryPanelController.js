const db = require('../config/db');

const PREDEFINED_QUERIES = [
    {
        id: 1,
        label: "Priority Queue (Kidney)",
        category: "Intermediate",
        description: "MELD-inspired priority queue calculation.",
        sql: "SELECT patient_id, patient_name, blood_group, urgency_level, waiting_since, (urgency_level*10 + DATEDIFF(CURRENT_DATE, waiting_since)) AS priority_score FROM Patients WHERE status='Waiting' AND required_organ='Kidney' ORDER BY priority_score DESC"
    },
    {
        id: 2,
        label: "Smart Match Engine",
        category: "Advanced",
        description: "INNER JOIN Donors -> Blood_Compatibility -> Patients with CASE score.",
        sql: "SELECT d.donor_name, p.patient_name, d.organ_type, CASE WHEN d.city=p.city THEN 95 ELSE 85 END AS match_score FROM Donors d INNER JOIN Blood_Compatibility bc ON d.blood_group=bc.donor_blood INNER JOIN Patients p ON bc.recipient_blood=p.blood_group WHERE d.organ_type=p.required_organ AND d.availability='Available' AND p.status='Waiting' ORDER BY match_score DESC"
    },
    {
        id: 3,
        label: "Hospital Leaderboard",
        category: "Aggregation",
        description: "LEFT JOIN Hospitals -> Donors -> Matches, COUNT, GROUP BY.",
        sql: "SELECT h.hospital_name, COUNT(m.match_id) AS total_matches FROM Hospitals h LEFT JOIN Donors d ON h.hospital_id=d.hospital_id LEFT JOIN Matches m ON d.donor_id=m.donor_id GROUP BY h.hospital_id, h.hospital_name ORDER BY total_matches DESC"
    },
    {
        id: 4,
        label: "Blood Compatibility Matrix",
        category: "Beginner",
        description: "GROUP_CONCAT of recipient_blood per donor_blood.",
        sql: "SELECT donor_blood, GROUP_CONCAT(recipient_blood ORDER BY recipient_blood ASC SEPARATOR ', ') AS compatible_recipients FROM Blood_Compatibility GROUP BY donor_blood"
    },
    {
        id: 5,
        label: "Audit Trail Last 20",
        category: "Security",
        description: "SELECT from Audit_Logs ORDER BY changed_at DESC LIMIT 20.",
        sql: "SELECT * FROM Audit_Logs ORDER BY changed_at DESC LIMIT 20"
    },
    {
        id: 6,
        label: "Critical Patients",
        category: "Beginner",
        description: "WHERE urgency_level >= 4 AND status=Waiting ORDER BY urgency DESC, waiting ASC.",
        sql: "SELECT * FROM Patients WHERE urgency_level >= 4 AND status='Waiting' ORDER BY urgency_level DESC, waiting_since ASC"
    },
    {
        id: 7,
        label: "Organ Supply vs Demand",
        category: "Aggregation",
        description: "SUM CASE + subquery for supply/demand per organ_type.",
        sql: "SELECT organ_type, SUM(supply) AS total_supply, SUM(demand) AS total_demand FROM (SELECT organ_type, 1 AS supply, 0 AS demand FROM Donors WHERE availability='Available' UNION ALL SELECT required_organ AS organ_type, 0 AS supply, 1 AS demand FROM Patients WHERE status='Waiting') combined GROUP BY organ_type"
    },
    {
        id: 8,
        label: "City Proximity Matches",
        category: "Advanced",
        description: "JOIN through Blood_Compatibility WHERE d.city = p.city.",
        sql: "SELECT d.donor_name, p.patient_name, d.city AS shared_city, d.organ_type FROM Donors d INNER JOIN Blood_Compatibility bc ON d.blood_group=bc.donor_blood INNER JOIN Patients p ON bc.recipient_blood=p.blood_group WHERE d.organ_type=p.required_organ AND d.city=p.city AND d.availability='Available' AND p.status='Waiting'"
    },
    {
        id: 9,
        label: "3NF Proof",
        category: "Advanced",
        description: "JOIN Donors with Hospitals showing hospital data is NOT in Donors table.",
        sql: "SELECT d.donor_name, d.city AS donor_city, h.hospital_name, h.city AS hospital_city FROM Donors d JOIN Hospitals h ON d.hospital_id=h.hospital_id"
    },
    {
        id: 10,
        label: "Full Match History 5-table JOIN",
        category: "Advanced",
        description: "Matches -> Organ_Requests -> Patients -> Donors -> Hospitals.",
        sql: "SELECT m.match_date, p.patient_name, d.donor_name, h.hospital_name, m.match_score FROM Matches m JOIN Organ_Requests req ON m.request_id=req.request_id JOIN Patients p ON req.patient_id=p.patient_id JOIN Donors d ON m.donor_id=d.donor_id JOIN Hospitals h ON d.hospital_id=h.hospital_id ORDER BY m.match_date DESC"
    },
    {
        id: 11,
        label: "View: Active Matches (5-table JOIN)",
        category: "Views",
        description: "Queries vw_active_matches — our pre-built view joining all 5 major tables",
        sql: "SELECT * FROM vw_active_matches ORDER BY match_date DESC;"
    },
    {
        id: 12,
        label: "View: Waiting Queue with Priority Score",
        category: "Views",
        description: "Uses vw_waiting_queue to show computed priority ranking",
        sql: "SELECT * FROM vw_waiting_queue ORDER BY priority_score DESC;"
    },
    {
        id: 13,
        label: "View: Hospital Statistics",
        category: "Views",
        description: "Shows donor count and match count per hospital via vw_hospital_stats",
        sql: "SELECT * FROM vw_hospital_stats ORDER BY total_matches DESC;"
    },
    {
        id: 14,
        label: "Call Stored Procedure (dry run EXPLAIN)",
        category: "Procedures",
        description: "EXPLAIN the stored procedure logic — demonstrates ACID transaction flow",
        sql: "EXPLAIN SELECT p.patient_id, d.donor_id FROM Patients p JOIN Blood_Compatibility bc ON p.blood_group = bc.recipient_blood JOIN Donors d ON bc.donor_blood = d.blood_group WHERE p.status='Waiting' AND d.availability='Available';"
    }
];

const getPredefinedQueries = (req, res) => {
    res.json(PREDEFINED_QUERIES);
};

const executeQuery = async (req, res) => {
    const { sql } = req.body;
    
    if (!sql) {
        return res.status(400).json({ message: 'SQL query is required' });
    }

    const trimmedSql = sql.trim();
    const upperSql = trimmedSql.toUpperCase();
    
    // Security check: Only allow SELECT, EXPLAIN, SHOW
    if (!upperSql.startsWith('SELECT') && !upperSql.startsWith('EXPLAIN') && !upperSql.startsWith('SHOW')) {
        return res.status(403).json({ message: 'Access forbidden: Only SELECT, EXPLAIN, and SHOW queries are allowed via this interface.' });
    }

    try {
        const startTime = Date.now();
        const [rows, fields] = await db.query(trimmedSql);
        const executionTimeMs = Date.now() - startTime;

        let explain = null;
        if (upperSql.startsWith('SELECT')) {
            try {
                const [explainRows] = await db.query(`EXPLAIN ${trimmedSql}`);
                explain = explainRows;
            } catch (err) {
                console.error("EXPLAIN failed:", err);
            }
        }

        const fieldNames = fields ? fields.map(f => f.name) : [];

        res.json({
            rows,
            fields: fieldNames,
            rowCount: Array.isArray(rows) ? rows.length : 0,
            executionTimeMs,
            explain
        });
    } catch (error) {
        console.error("Query Execution Error:", error);
        res.status(500).json({ message: error.message || 'Database error occurred' });
    }
};

const getSchema = async (req, res) => {
    try {
        const [tables] = await db.query('SHOW TABLES');
        const schema = [];
        
        for (const tableObj of tables) {
            const tableName = Object.values(tableObj)[0];
            const [columns] = await db.query(`SHOW COLUMNS FROM ??`, [tableName]);
            const [info] = await db.query(`SELECT TABLE_ROWS, DATA_LENGTH FROM information_schema.TABLES WHERE TABLE_SCHEMA='lifelink_db' AND TABLE_NAME=?`, [tableName]);
            
            schema.push({
                name: tableName,
                columns: columns.map(c => ({
                    name: c.Field,
                    type: c.Type,
                    null: c.Null,
                    key: c.Key,
                    default: c.Default,
                    extra: c.Extra
                })),
                rowCount: info[0]?.TABLE_ROWS || 0
            });
        }
        res.json({ tables: schema });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching schema' });
    }
};

const getViews = async (req, res) => {
    try {
        const [views] = await db.query(`SELECT TABLE_NAME, VIEW_DEFINITION FROM information_schema.VIEWS WHERE TABLE_SCHEMA='lifelink_db'`);
        res.json({ views: views.map(v => ({ name: v.TABLE_NAME, definition: v.VIEW_DEFINITION })) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching views' });
    }
};

const getRelationships = async (req, res) => {
    try {
        const [relationships] = await db.query(`
            SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME, CONSTRAINT_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA='lifelink_db' AND REFERENCED_TABLE_NAME IS NOT NULL
        `);
        res.json({ relationships });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching relationships' });
    }
};

module.exports = { getPredefinedQueries, executeQuery, getSchema, getViews, getRelationships };
