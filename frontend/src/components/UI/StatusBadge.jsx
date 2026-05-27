
const StatusBadge = ({ status }) => {
    let color = 'bg-gray-500/20 text-gray-400';
    if (status === 'Available' || status === 'Approved') color = 'bg-green-500/20 text-green-400';
    else if (status === 'Matched' || status === 'Pending') color = 'bg-amber-500/20 text-amber-400';
    else if (status === 'Rejected') color = 'bg-red-500/20 text-red-400';

    return (
        <span className={`px-2 py-1 rounded text-xs font-bold ${color}`}>
            {status}
        </span>
    );
};

export default StatusBadge;
