import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";

function MyLots() {
    const [lots, setLots] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [form, setForm] = useState({
        booking: "",
        productName: "",
        quantity: "",
        weight: "",
        storageStartDate: new Date().toISOString().split("T")[0],
        expiryDate: ""
    });

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        try {
            const [lotsRes, bookingsRes] = await Promise.all([
                API.get("/api/lots/my-lots"),
                API.get("/api/bookings/my-bookings")
            ]);
            setLots(lotsRes.data.data || []);
            const eligible = (bookingsRes.data.data || []).filter((b) =>
                ["Approved", "Confirmed", "Active"].includes(b.status)
            );
            setBookings(eligible);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load lots" });
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateLot(e) {
        e.preventDefault();
        setSaving(true);
        setFeedback({ type: "", text: "" });
        try {
            const selectedBooking = bookings.find((b) => b._id === form.booking);
            await API.post("/api/lots", {
                booking: form.booking,
                chamber: selectedBooking?.chamber?._id,
                productName: form.productName,
                quantity: Number(form.quantity),
                weight: Number(form.weight) || 0,
                storageStartDate: form.storageStartDate,
                expiryDate: form.expiryDate || undefined
            });
            setFeedback({ type: "success", text: "Lot added to inventory successfully." });
            setForm({
                booking: "",
                productName: "",
                quantity: "",
                weight: "",
                storageStartDate: new Date().toISOString().split("T")[0],
                expiryDate: ""
            });
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to create lot" });
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setSaving(true);
        try {
            await API.delete(`/api/lots/${deleteTarget._id}`);
            setFeedback({ type: "success", text: "Lot deleted successfully." });
            setDeleteTarget(null);
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to delete lot" });
            setDeleteTarget(null);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">My Inventory Lots</h2>
                <p className="text-sm text-slate-500">Register and track your stored goods by lot</p>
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
                    onSubmit={handleCreateLot}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1"
                >
                    <h3 className="mb-4 text-base font-bold text-slate-800">Add New Lot</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Confirmed Booking *
                            </label>
                            <select
                                required
                                value={form.booking}
                                onChange={(e) => setForm({ ...form, booking: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                            >
                                <option value="">Select booking</option>
                                {bookings.map((b) => (
                                    <option key={b._id} value={b._id}>
                                        {b.chamber?.chamberName} — {b.quantity} units ({b.status})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Product Name *</label>
                            <input
                                type="text"
                                required
                                value={form.productName}
                                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                                placeholder="e.g., Organic Potatoes"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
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
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Storage Date *
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={form.storageStartDate}
                                    onChange={(e) => setForm({ ...form, storageStartDate: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Expiry Date</label>
                                <input
                                    type="date"
                                    value={form.expiryDate}
                                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saving || bookings.length === 0}
                            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {saving ? "Creating..." : "Create Lot"}
                        </button>
                    </div>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
                    <h3 className="mb-4 text-base font-bold text-slate-800">Stored Lots</h3>
                    {loading ? (
                        <p className="py-8 text-center text-sm text-slate-500">Loading lots...</p>
                    ) : lots.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">No lots registered yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="py-2.5 pr-4">Product</th>
                                        <th className="py-2.5 pr-4">Chamber</th>
                                        <th className="py-2.5 pr-4">Qty</th>
                                        <th className="py-2.5 pr-4">Dates</th>
                                        <th className="py-2.5 pr-4">Status</th>
                                        <th className="py-2.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {lots.map((lot) => (
                                        <tr key={lot._id} className="hover:bg-slate-50">
                                            <td className="py-3 pr-4 font-semibold text-slate-800">{lot.productName}</td>
                                            <td className="py-3 pr-4">{lot.chamber?.chamberName || "-"}</td>
                                            <td className="py-3 pr-4">
                                                {lot.quantity} {lot.weight > 0 ? `(${lot.weight}kg)` : ""}
                                            </td>
                                            <td className="py-3 pr-4 text-xs text-slate-600">
                                                <div>In: {new Date(lot.storageStartDate).toLocaleDateString()}</div>
                                                {lot.expiryDate && (
                                                    <div>Exp: {new Date(lot.expiryDate).toLocaleDateString()}</div>
                                                )}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <StatusBadge status={lot.status} />
                                            </td>
                                            <td className="py-3 text-right">
                                                <button
                                                    onClick={() => setDeleteTarget(lot)}
                                                    className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                                >
                                                    Delete
                                                </button>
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
                isOpen={Boolean(deleteTarget)}
                title="Delete Lot"
                message={`Are you sure you want to delete lot "${deleteTarget?.productName}"?`}
                confirmText="Delete"
                loading={saving}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default MyLots;
