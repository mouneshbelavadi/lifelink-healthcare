import { useState, useEffect } from 'react';

const VIABILITY_HOURS = { Heart: 6, Lungs: 8, Liver: 24, Kidney: 36 };

const ViabilityTimer = ({ organType, matchedAt }) => {
    const [timeLeft, setTimeLeft] = useState(null);
    const [progress, setProgress] = useState(100);

    const totalHours = VIABILITY_HOURS[organType] || 24;
    const totalMs = totalHours * 3600000;

    useEffect(() => {
        if (!matchedAt) return;
        
        const startTime = new Date(matchedAt).getTime();
        const endTime = startTime + totalMs;

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const diff = endTime - now;

            if (diff <= 0) {
                setTimeLeft('EXPIRED');
                setProgress(0);
                clearInterval(interval);
            } else {
                const h = Math.floor(diff / (1000 * 60 * 60));
                const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
                setProgress((diff / totalMs) * 100);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [matchedAt, totalMs]);

    if (!timeLeft) return null;

    const isCritical = progress < 25;
    const strokeColor = progress > 50 ? '#4ade80' : progress > 25 ? '#fbbf24' : '#f87171';
    
    return (
        <div className="flex flex-col items-center justify-center p-4 bg-medical-card rounded-xl border border-medical-border">
            <h3 className="text-gray-400 font-bold mb-4 uppercase text-xs tracking-wider">{organType} Viability</h3>
            <div className={`relative w-40 h-40 ${isCritical ? 'animate-pulse' : ''}`}>
                <svg viewBox="0 0 36 36" className="w-40 h-40 transform -rotate-90">
                    <path className="text-medical-dark" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path 
                        stroke={strokeColor} 
                        strokeDasharray={`${progress}, 100`} 
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                        fill="none" strokeWidth="2" 
                        className="transition-all duration-1000 ease-linear"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-2xl font-mono font-bold ${isCritical ? 'text-red-400' : 'text-gray-100'}`}>{timeLeft}</span>
                </div>
            </div>
        </div>
    );
};

export default ViabilityTimer;
