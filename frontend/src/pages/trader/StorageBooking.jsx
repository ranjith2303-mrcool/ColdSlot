import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";

function StorageBooking() {
    const [chambers, setChambers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [cancelTarget, setCancelTarget] = useState(null);

    const [form, setForm] = useState({
        chamber: "",
        quantity: "",
        weight: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
        notes: ""
    });

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        try {
            const [chRes, bkRes] = await Promise.all([
                API.get("/api/chambers"),
                API.get("/api/bookings/my-bookings")
            ]);
            setChambers(chRes.data.data || []);
            setBookings(bkRes.data.data || []);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load data" });
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateBooking(e) {
        e.preventDefault();
        setSubmitting(true);
        setFeedback({ type: "", text: "" });
        try {
            await API.post("/api/bookings", {
                chamber: form.chamber,
                quantity: Number(form.quantity),
                weight: Number(form.weight) || 0,
                startDate: form.startDate,
                endDate: form.endDate,
                notes: form.notes
            });
            setFeedback({ type: "success", text: "Booking request submitted! Awaiting confirmation." });
            setForm({
                chamber: "",
                quantity: "",
                weight: "",
                startDate: new Date().toISOString().split("T")[0],
                endDate: "",
                notes: ""
            });
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to create booking" });
        } finally {
            setSubmitting(false);
        }
    }

    async function handleCancelBooking() {
        if (!cancelTarget) return;
        setSubmitting(true);
        try {
            await API.patch(`/api/bookings/${cancelTarget._id}/status`, { status: "Cancelled" });
            setFeedback({ type: "success", text: "Booking cancelled successfully." });
            setCancelTarget(null);
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to cancel booking" });
            setCancelTarget(null);
        } finally {
            setSubmitting(false);
        }
    }

    const availableChambers = chambers.filter((c) => c.status === "Available" && c.availableCapacity > 0);
    const selectedChamber = chambers.find((c) => c._id === form.chamber);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">Storage Bookings & Chambers</h2>
                <p className="text-sm text-slate-500">Reserve cold storage space and manage your bookings</p>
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleCreateBooking}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1"
                >
                    <h3 className="mb-4 text-base font-bold text-slate-800">Book a Chamber</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Chamber *</label>
                            <select
                                required
                                value={form.chamber}
                                onChange={(e) => setForm({ ...form, chamber: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                            >
                                <option value="">Select available chamber</option>
                                {availableChambers.map((ch) => (
                                    <option key={ch._id} value={ch._id}>
                                        {ch.chamberName} ({ch.zoneType}, {ch.temperature}°C) — Avail: {ch.availableCapacity}
                                    </option>
                                ))}
                            </select>
                            {selectedChamber && (
                                <p className="mt-1 text-xs text-slate-500">
                                    Rate: ₹{selectedChamber.ratePerUnitPerDay}/unit/day · Max: {selectedChamber.availableCapacity}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    max={selectedChamber?.availableCapacity || undefined}
                                    required
                                    value={form.quantity}
                                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Weight (kg)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    value={form.weight}
                                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Start Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.startDate}
                                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">End Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.endDate}
                                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
                            <textarea
                                rows="2"
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                placeholder="Handling instructions or product notes"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {submitting ? "Submitting..." : "Submit Booking"}
                        </button>
                    </div>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
                    <h3 className="mb-4 text-base font-bold text-slate-800">My Bookings</h3>
                    {loading ? (
                        <p className="py-8 text-center text-sm text-slate-500">Loading bookings...</p>
                    ) : bookings.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">You have no bookings yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="py-2.5 pr-4">Chamber</th>
                                        <th className="py-2.5 pr-4">Qty</th>
                                        <th className="py-2.5 pr-4">Dates</th>
                                        <th className="py-2.5 pr-4">Status</th>
                                        <th className="py-2.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {bookings.map((b) => (
                                        <tr key={b._id} className="hover:bg-slate-50">
                                            <td className="py-3 pr-4">
                                                <p className="font-semibold text-slate-800">
                                                    {b.chamber?.chamberName || "-"}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {b.chamber?.zoneType} ({b.chamber?.temperature}°C)
                                                </p>
                                            </td>
                                            <td className="py-3 pr-4">{b.quantity}</td>
                                            <td className="py-3 pr-4 text-xs text-slate-600">
                                                {new Date(b.startDate).toLocaleDateString()} –{" "}
                                                {new Date(b.endDate).toLocaleDateString()}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <StatusBadge status={b.status} />
                                            </td>
                                            <td className="py-3 text-right">
                                                {["Pending", "Approved", "Confirmed"].includes(b.status) && (
                                                    <button
                                                        onClick={() => setCancelTarget(b)}
                                                        className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmDialog
                isOpen={Boolean(cancelTarget)}
                title="Cancel Booking"
                message={`Are you sure you want to cancel your booking for "${cancelTarget?.chamber?.chamberName}"?`}
                confirmText="Cancel Booking"
                loading={submitting}
                onConfirm={handleCancelBooking}
                onCancel={() => setCancelTarget(null)}
            />
        </div>
    );
}

export default StorageBooking;
