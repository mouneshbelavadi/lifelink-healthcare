const WebSocket = require('ws');

let wss = null;

const initWebSocket = (server) => {
    wss = new WebSocket.Server({ server });

    wss.on('connection', (ws) => {
        console.log('New WebSocket client connected');

        ws.on('close', () => {
            console.log('WebSocket client disconnected');
        });
    });
};

const broadcast = (event) => {
    if (!wss) return;
    
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(event));
        }
    });
};

module.exports = { initWebSocket, broadcast };
