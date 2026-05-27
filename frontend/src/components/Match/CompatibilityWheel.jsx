import { useState } from 'react';

const BLOOD_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const COMPATIBILITY = {
    'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    'O+': ['O+', 'A+', 'B+', 'AB+'],
    'A-': ['A-', 'A+', 'AB-', 'AB+'],
    'A+': ['A+', 'AB+'],
    'B-': ['B-', 'B+', 'AB-', 'AB+'],
    'B+': ['B+', 'AB+'],
    'AB-': ['AB-', 'AB+'],
    'AB+': ['AB+']
};

const CompatibilityWheel = () => {
    const [selected, setSelected] = useState(null);

    const getSegmentColor = (type) => {
        if (!selected) return '#1f2937';
        if (selected === type) return '#3b82f6';
        if (COMPATIBILITY[selected]?.includes(type)) return '#4ade80';
        return '#f87171';
    };

    return (
        <div className="flex flex-col items-center p-6 bg-medical-card rounded-xl border border-medical-border">
            <h3 className="text-lg font-bold text-gray-100 mb-6">Interactive Blood Compatibility</h3>
            
            <div className="relative w-64 h-64">
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    {BLOOD_TYPES.map((type, i) => {
                        const angle = 360 / BLOOD_TYPES.length;
                        const startAngle = i * angle;
                        const endAngle = (i + 1) * angle;
                        
                        const startX = 50 + 40 * Math.cos(Math.PI * startAngle / 180);
                        const startY = 50 + 40 * Math.sin(Math.PI * startAngle / 180);
                        const endX = 50 + 40 * Math.cos(Math.PI * endAngle / 180);
                        const endY = 50 + 40 * Math.sin(Math.PI * endAngle / 180);

                        const textAngle = startAngle + angle / 2;
                        const textX = 50 + 25 * Math.cos(Math.PI * textAngle / 180);
                        const textY = 50 + 25 * Math.sin(Math.PI * textAngle / 180);

                        return (
                            <g key={type} onClick={() => setSelected(type)} className="cursor-pointer hover:opacity-80 transition-opacity">
                                <path 
                                    d={`M50,50 L${startX},${startY} A40,40 0 0,1 ${endX},${endY} Z`} 
                                    fill={getSegmentColor(type)} 
                                    stroke="#0a0f1e" 
                                    strokeWidth="1" 
                                />
                                <text 
                                    x={textX} 
                                    y={textY} 
                                    fill="#fff" 
                                    fontSize="6" 
                                    fontWeight="bold" 
                                    textAnchor="middle" 
                                    alignmentBaseline="middle"
                                    transform={`rotate(90 ${textX} ${textY})`}
                                >
                                    {type}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
            
            <div className="mt-8 flex gap-4 text-xs font-medium text-gray-300">
                <div className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-500 rounded-full"></span> Donor</div>
                <div className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-400 rounded-full"></span> Compatible</div>
                <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-400 rounded-full"></span> Incompatible</div>
            </div>
        </div>
    );
};

export default CompatibilityWheel;
