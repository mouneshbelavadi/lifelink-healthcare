
const UrgencyBadge = ({ level }) => {
    const colors = {
        1: 'bg-gray-500/20 text-gray-400',
        2: 'bg-blue-500/20 text-blue-400',
        3: 'bg-amber-500/20 text-amber-400',
        4: 'bg-orange-500/20 text-orange-400',
        5: 'bg-red-500/20 text-red-500 animate-pulse'
    };
    
    return (
        <span className={`px-2 py-1 rounded text-xs font-bold ${colors[level] || colors[1]}`}>
            Level {level}
        </span>
    );
};

export default UrgencyBadge;
