require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { initWebSocket } = require('./websocket/wsServer');
const authRoutes = require('./routes/authRoutes');
const donorRoutes = require('./routes/donorRoutes');
const patientRoutes = require('./routes/patientRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const matchRoutes = require('./routes/matchRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const logRoutes = require('./routes/logRoutes');
const queryPanelRoutes = require('./routes/queryPanelRoutes');

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/analytics', analyticsRoutes);
console.log('[Routes] Analytics route mounted');
app.use('/api/logs', logRoutes);
app.use('/api/query-panel', queryPanelRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('[Server Error]', err.message);
    res.status(500).json({ error: err.message });
});

const server = http.createServer(app);

// Initialize WebSocket
initWebSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
