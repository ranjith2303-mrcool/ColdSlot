import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useAuth } from "../../context/useAuth";

const emptyForm = {
    chamberName: "",
    chamberNumber: "",
    zoneType: "Chilled",
    capacity: "",
    temperature: "",
    ratePerUnitPerDay: "",
    status: "Available"
};

function ChambersManagement() {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";
    const [chambers, setChambers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [zoneFilter, setZoneFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [deleteTarget, setDeleteTarget] = useState(null);

    useEffect(() => {
        fetchChambers();
    }, []);

    async function fetchChambers() {
        setLoading(true);
        try {
            const res = await API.get("/api/chambers");
            setChambers(res.data.data || []);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load chambers" });
        } finally {
            setLoading(false);
        }
    }

    function openCreateModal() {
        setEditingId(null);
        setForm(emptyForm);
        setShowModal(true);
    }

    function openEditModal(ch) {
        setEditingId(ch._id);
        setForm({
            chamberName: ch.chamberName || "",
            chamberNumber: ch.chamberNumber || "",
            zoneType: ch.zoneType || "Chilled",
            capacity: ch.capacity ?? "",
            temperature: ch.temperature ?? "",
            ratePerUnitPerDay: ch.ratePerUnitPerDay ?? "",
            status: ch.status || "Available"
        });
        setShowModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setFeedback({ type: "", text: "" });
        try {
            const payload = {
                ...form,
                capacity: Number(form.capacity),
                temperature: Number(form.temperature),
                ratePerUnitPerDay: Number(form.ratePerUnitPerDay)
            };
            if (editingId) {
                await API.put(`/api/chambers/${editingId}`, payload);
                setFeedback({ type: "success", text: "Chamber updated successfully." });
            } else {
                await API.post("/api/chambers", payload);
                setFeedback({ type: "success", text: "Chamber added successfully." });
            }
            setShowModal(false);
            fetchChambers();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to save chamber" });
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setSaving(true);
        try {
            await API.delete(`/api/chambers/${deleteTarget._id}`);
            setFeedback({ type: "success", text: "Chamber deleted successfully." });
            setDeleteTarget(null);
            fetchChambers();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to delete chamber" });
            setDeleteTarget(null);
        } finally {
            setSaving(false);
        }
    }

    const filtered = chambers.filter((ch) => {
        const matchesSearch =
            !search.trim() ||
            ch.chamberName.toLowerCase().includes(search.toLowerCase()) ||
            (ch.chamberNumber || "").toLowerCase().includes(search.toLowerCase());
        const matchesZone = !zoneFilter || ch.zoneType === zoneFilter;
        const matchesStatus = !statusFilter || ch.status === statusFilter;
        return matchesSearch && matchesZone && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Chamber Management</h2>
                    <p className="text-sm text-slate-500">Configure cold storage chambers, temperatures, and capacity</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    + Add Chamber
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
                    placeholder="Search by chamber name or number..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Zones</option>
                    <option value="Chilled">Chilled</option>
                    <option value="Frozen">Frozen</option>
                    <option value="Deep-Freeze">Deep-Freeze</option>
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Full">Full</option>
                    <option value="Maintenance">Maintenance</option>
                </select>
            </div>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading chambers...</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                    No chambers match your filters.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Chamber</th>
                                <th className="px-4 py-3">Zone</th>
                                <th className="px-4 py-3">Temp (°C)</th>
                                <th className="px-4 py-3">Capacity (Avail / Total)</th>
                                <th className="px-4 py-3">Rate / Unit / Day</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((ch) => (
                                <tr key={ch._id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-slate-900">{ch.chamberName}</p>
                                        {ch.chamberNumber && (
                                            <p className="text-xs text-slate-500">#{ch.chamberNumber}</p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">{ch.zoneType}</td>
                                    <td className="px-4 py-3">{ch.temperature}°C</td>
                                    <td className="px-4 py-3">
                                        <span className="font-semibold text-slate-800">{ch.availableCapacity}</span> /{" "}
                                        {ch.capacity}
                                    </td>
                                    <td className="px-4 py-3">₹{ch.ratePerUnitPerDay}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={ch.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="inline-flex gap-2">
                                            <button
                                                onClick={() => openEditModal(ch)}
                                                className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            {isAdmin && (
                                                <button
                                                    onClick={() => setDeleteTarget(ch)}
                                                    className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">
                            {editingId ? "Edit Chamber" : "Add New Chamber"}
                        </h3>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Chamber Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.chamberName}
                                        onChange={(e) => setForm({ ...form, chamberName: e.target.value })}
                                        placeholder="e.g., Alpha Cold Room"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Chamber Number
                                    </label>
                                    <input
                                        type="text"
                                        value={form.chamberNumber}
                                        onChange={(e) => setForm({ ...form, chamberNumber: e.target.value })}
                                        placeholder="e.g., CH-101"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Zone Type *</label>
                                    <select
                                        value={form.zoneType}
                                        onChange={(e) => setForm({ ...form, zoneType: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="Chilled">Chilled</option>
                                        <option value="Frozen">Frozen</option>
                                        <option value="Deep-Freeze">Deep-Freeze</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Capacity (units) *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={form.capacity}
                                        onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Temperature (°C) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={form.temperature}
                                        onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Rate / Unit / Day (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={form.ratePerUnitPerDay}
                                        onChange={(e) => setForm({ ...form, ratePerUnitPerDay: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="Available">Available</option>
                                        <option value="Full">Full</option>
                                        <option value="Maintenance">Maintenance</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {saving ? "Saving..." : editingId ? "Update Chamber" : "Create Chamber"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Delete Chamber"
                message={`Are you sure you want to delete "${deleteTarget?.chamberName}"?`}
                confirmText="Delete"
                loading={saving}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default ChambersManagement;
