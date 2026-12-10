import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";

function LotsOverview() {
    const [lots, setLots] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [showCreate, setShowCreate] = useState(false);
    const [saving, setSaving] = useState(false);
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
                API.get("/api/lots"),
                API.get("/api/bookings")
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
            setFeedback({ type: "success", text: "Lot created successfully." });
            setShowCreate(false);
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

    async function handleStatusChange(lotId, newStatus) {
        try {
            await API.put(`/api/lots/${lotId}`, { status: newStatus });
            setFeedback({ type: "success", text: `Lot status updated to ${newStatus}.` });
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to update lot" });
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

    const filtered = lots.filter((l) => {
        const matchesSearch =
            !search.trim() ||
            l.productName.toLowerCase().includes(search.toLowerCase()) ||
            (l.trader?.name || "").toLowerCase().includes(search.toLowerCase()) ||
            (l.chamber?.chamberName || "").toLowerCase().includes(search.toLowerCase());
        const matchesStatus = !statusFilter || l.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Lots & Inventory</h2>
                    <p className="text-sm text-slate-500">Track stored product lots, quantities, and expiry dates</p>
                </div>
                <button
                    onClick={() => setShowCreate(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    + Create Lot
                </button>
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
                    placeholder="Search product, customer, or chamber..."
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
                    <option value="Stored">Stored</option>
                    <option value="Partially Withdrawn">Partially Withdrawn</option>
                    <option value="Withdrawn">Withdrawn</option>
                    <option value="Expired">Expired</option>
                </select>
            </div>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading lots...</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                    No lots found.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Product</th>
                                <th className="px-4 py-3">Customer</th>
                                <th className="px-4 py-3">Chamber</th>
                                <th className="px-4 py-3">Qty / Weight</th>
                                <th className="px-4 py-3">Storage / Expiry</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((lot) => (
                                <tr key={lot._id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 font-semibold text-slate-900">{lot.productName}</td>
                                    <td className="px-4 py-3 text-slate-700">{lot.trader?.name || "-"}</td>
                                    <td className="px-4 py-3 text-slate-700">{lot.chamber?.chamberName || "-"}</td>
                                    <td className="px-4 py-3">
                                        {lot.quantity} units {lot.weight > 0 ? `(${lot.weight} kg)` : ""}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        <div>In: {new Date(lot.storageStartDate).toLocaleDateString()}</div>
                                        {lot.expiryDate && (
                                            <div>Exp: {new Date(lot.expiryDate).toLocaleDateString()}</div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={lot.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="inline-flex items-center gap-2">
                                            <select
                                                value={lot.status}
                                                onChange={(e) => handleStatusChange(lot._id, e.target.value)}
                                                className="rounded-md border border-slate-300 px-2 py-1 text-xs outline-none"
                                            >
                                                <option value="Stored">Stored</option>
                                                <option value="Partially Withdrawn">Partially Withdrawn</option>
                                                <option value="Withdrawn">Withdrawn</option>
                                                <option value="Expired">Expired</option>
                                            </select>
                                            <button
                                                onClick={() => setDeleteTarget(lot)}
                                                className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">Create Storage Lot</h3>
                        <form onSubmit={handleCreateLot} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Approved/Active Booking *
                                </label>
                                <select
                                    required
                                    value={form.booking}
                                    onChange={(e) => setForm({ ...form, booking: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">Select a booking</option>
                                    {bookings.map((b) => (
                                        <option key={b._id} value={b._id}>
                                            {b.trader?.name} — {b.chamber?.chamberName} ({b.quantity} units)
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Product Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.productName}
                                    onChange={(e) => setForm({ ...form, productName: e.target.value })}
                                    placeholder="e.g., Fresh Apples"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        required
                                        value={form.quantity}
                                        onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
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
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Storage Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={form.storageStartDate}
                                        onChange={(e) => setForm({ ...form, storageStartDate: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Expiry Date
                                    </label>
                                    <input
                                        type="date"
                                        value={form.expiryDate}
                                        onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCreate(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {saving ? "Creating..." : "Create Lot"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Delete Lot"
                message={`Delete lot "${deleteTarget?.productName}"?`}
                confirmText="Delete"
                loading={saving}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default LotsOverview;
