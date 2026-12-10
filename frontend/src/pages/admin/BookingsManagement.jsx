import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";

function BookingsManagement() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [actionTarget, setActionTarget] = useState(null);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchBookings();
    }, []);

    async function fetchBookings() {
        setLoading(true);
        try {
            const res = await API.get("/api/bookings");
            setBookings(res.data.data || []);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load bookings" });
        } finally {
            setLoading(false);
        }
    }

    async function confirmStatusChange() {
        if (!actionTarget) return;
        setProcessing(true);
        setFeedback({ type: "", text: "" });
        try {
            await API.patch(`/api/bookings/${actionTarget.booking._id}/status`, {
                status: actionTarget.nextStatus
            });
            setFeedback({
                type: "success",
                text: `Booking marked as ${actionTarget.nextStatus}.`
            });
            setActionTarget(null);
            fetchBookings();
        } catch (err) {
            setFeedback({
                type: "error",
                text: err.response?.data?.message || "Failed to update booking status"
            });
            setActionTarget(null);
        } finally {
            setProcessing(false);
        }
    }

    const filtered = bookings.filter((b) => {
        const matchesStatus = !statusFilter || b.status === statusFilter;
        const matchesSearch =
            !search.trim() ||
            (b.trader?.name || "").toLowerCase().includes(search.toLowerCase()) ||
            (b.trader?.email || "").toLowerCase().includes(search.toLowerCase()) ||
            (b.chamber?.chamberName || "").toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">Booking Management</h2>
                <p className="text-sm text-slate-500">Review, approve, activate, or complete cold storage bookings</p>
            </div>

            {feedback.text && (
                <div
                    className={`rounded-lg border px-4 py-3 text-sm ${
                        feedback.type === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                    }`}
                >
                    {feedback.text}
                </div>
            )}

            <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <input
                    type="text"
                    placeholder="Search by customer or chamber..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading bookings...</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                    No bookings found.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Customer</th>
                                <th className="px-4 py-3">Chamber</th>
                                <th className="px-4 py-3">Qty / Weight</th>
                                <th className="px-4 py-3">Duration</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((b) => (
                                <tr key={b._id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-slate-900">{b.trader?.name || "Unknown"}</p>
                                        <p className="text-xs text-slate-500">{b.trader?.email}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-slate-800">{b.chamber?.chamberName || "-"}</p>
                                        <p className="text-xs text-slate-500">{b.chamber?.zoneType}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        {b.quantity} units {b.weight > 0 ? `(${b.weight} kg)` : ""}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        {new Date(b.startDate).toLocaleDateString()} –{" "}
                                        {new Date(b.endDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={b.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                                            {b.status === "Pending" && (
                                                <>
                                                    <button
                                                        onClick={() =>
                                                            setActionTarget({ booking: b, nextStatus: "Confirmed" })
                                                        }
                                                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setActionTarget({ booking: b, nextStatus: "Rejected" })
                                                        }
                                                        className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {(b.status === "Approved" || b.status === "Confirmed") && (
                                                <button
                                                    onClick={() =>
                                                        setActionTarget({ booking: b, nextStatus: "Active" })
                                                    }
                                                    className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                                                >
                                                    Activate
                                                </button>
                                            )}
                                            {["Approved", "Confirmed", "Active"].includes(b.status) && (
                                                <>
                                                    <button
                                                        onClick={() =>
                                                            setActionTarget({ booking: b, nextStatus: "Completed" })
                                                        }
                                                        className="rounded-md bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-700"
                                                    >
                                                        Complete
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setActionTarget({ booking: b, nextStatus: "Cancelled" })
                                                        }
                                                        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <ConfirmDialog
                isOpen={Boolean(actionTarget)}
                title={`Update Booking to ${actionTarget?.nextStatus}`}
                message={`Confirm changing booking for ${actionTarget?.booking?.trader?.name || "customer"} in ${actionTarget?.booking?.chamber?.chamberName || "chamber"} to "${actionTarget?.nextStatus}"?`}
                confirmText={actionTarget?.nextStatus || "Confirm"}
                variant={["Rejected", "Cancelled"].includes(actionTarget?.nextStatus) ? "danger" : "primary"}
                loading={processing}
                onConfirm={confirmStatusChange}
                onCancel={() => setActionTarget(null)}
            />
        </div>
    );
}

export default BookingsManagement;
