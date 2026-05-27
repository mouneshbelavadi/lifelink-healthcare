import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

const useWebSocket = () => {
    const retryCount = useRef(0);

    useEffect(() => {
        let ws;
        let timeoutId;

        const connect = () => {
            const wsUrl = window.location.protocol === 'https:' ? `wss://${window.location.host}/` : `ws://localhost:5000/`;
            ws = new WebSocket(wsUrl);

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'match_found') {
                        toast.success(data.message, { duration: 6000, icon: '🎉' });
                    } else if (data.type === 'critical_patient') {
                        toast.error(data.message, { duration: 8000, icon: '🚨' });
                    } else if (data.type === 'viability_warning') {
                        toast(data.message, { icon: '⚠️', duration: 8000 });
                    } else if (data.type === 'new_donor') {
                        toast(data.message, { icon: '💚' });
                    }
                } catch (error) {
                    console.error("Error handling WS message:", error);
                }
            };

            ws.onopen = () => {
                retryCount.current = 0; // reset on success
            };

            ws.onclose = () => {
                if (retryCount.current < 5) {
                    retryCount.current += 1;
                    toast(`Reconnecting to live updates... (Attempt ${retryCount.current}/5)`, { icon: '🔄', id: 'ws-reconnect' });
                    timeoutId = setTimeout(connect, 3000);
                } else {
                    toast.error('Lost connection to live updates. Please refresh.', { id: 'ws-reconnect' });
                }
            };
        };

        connect();

        return () => {
            clearTimeout(timeoutId);
            if (ws) {
                ws.onclose = null; // prevent reconnect on intentional unmount
                ws.close();
            }
        };
    }, []);
};

export default useWebSocket;
