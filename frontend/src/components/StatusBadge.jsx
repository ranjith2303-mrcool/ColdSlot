const STATUS_STYLES = {
    Available: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Full: "bg-amber-100 text-amber-800 border-amber-200",
    Maintenance: "bg-slate-200 text-slate-800 border-slate-300",

    Pending: "bg-amber-100 text-amber-800 border-amber-200",
    Approved: "bg-blue-100 text-blue-800 border-blue-200",
    Confirmed: "bg-indigo-100 text-indigo-800 border-indigo-200",
    Active: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Completed: "bg-teal-100 text-teal-800 border-teal-200",
    Rejected: "bg-red-100 text-red-800 border-red-200",
    Cancelled: "bg-gray-200 text-gray-700 border-gray-300",

    Stored: "bg-emerald-100 text-emerald-800 border-emerald-200",
    "Partially Withdrawn": "bg-amber-100 text-amber-800 border-amber-200",
    Withdrawn: "bg-slate-200 text-slate-700 border-slate-300",
    Expired: "bg-red-100 text-red-800 border-red-200",

    Paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Overdue: "bg-red-100 text-red-800 border-red-200"
};

function StatusBadge({ status }) {
    const cls = STATUS_STYLES[status] || "bg-gray-100 text-gray-700 border-gray-200";
    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
            {status}
        </span>
    );
}

export default StatusBadge;
