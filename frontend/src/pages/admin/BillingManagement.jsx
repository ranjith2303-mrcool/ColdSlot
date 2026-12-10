import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";

function BillingManagement() {
    const [bills, setBills] = useState([]);
    const [lots, setLots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [showGenerate, setShowGenerate] = useState(false);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", text: "" });

    const [form, setForm] = useState({
        lotId: "",
        quantity: "",
        withdrawalDate: new Date().toISOString().split("T")[0],
        additionalCharges: "0",
        notes: ""
    });

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        try {
            const [billsRes, lotsRes] = await Promise.all([
                API.get("/api/billings"),
                API.get("/api/lots")
            ]);
            setBills(billsRes.data.data || []);
            setLots(lotsRes.data.data || []);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load billing records" });
        } finally {
            setLoading(false);
        }
    }

    async function handleGenerateBill(e) {
        e.preventDefault();
        setSaving(true);
        setFeedback({ type: "", text: "" });
        try {
            await API.post("/api/billings/generate", {
                lotId: form.lotId,
                quantity: Number(form.quantity),
                withdrawalDate: form.withdrawalDate,
                additionalCharges: Number(form.additionalCharges) || 0,
                notes: form.notes
            });
            setFeedback({ type: "success", text: "Bill generated and calculated on server." });
            setShowGenerate(false);
            setForm({
                lotId: "",
                quantity: "",
                withdrawalDate: new Date().toISOString().split("T")[0],
                additionalCharges: "0",
                notes: ""
            });
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to generate bill" });
        } finally {
            setSaving(false);
        }
    }

    async function handleStatusChange(billId, status) {
        try {
            await API.patch(`/api/billings/${billId}/status`, { status });
            setFeedback({ type: "success", text: `Payment status updated to ${status}.` });
            fetchData();
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to update payment status" });
        }
    }

    const filtered = bills.filter((b) => !statusFilter || b.status === statusFilter);

    const totalPaid = bills
        .filter((b) => b.status === "Paid")
        .reduce((sum, b) => sum + b.totalAmount, 0);
    const totalPending = bills
        .filter((b) => ["Pending", "Overdue"].includes(b.status))
        .reduce((sum, b) => sum + b.totalAmount, 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Billing & Payments</h2>
                    <p className="text-sm text-slate-500">Generate invoices, calculate storage fees, and track payments</p>
                </div>
                <button
                    onClick={() => setShowGenerate(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    + Generate Bill
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Total Bills</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{bills.length}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Collected Revenue</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-600">₹{totalPaid.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Outstanding Balance</p>
                    <p className="mt-1 text-2xl font-bold text-amber-600">₹{totalPending.toLocaleString()}</p>
                </div>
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

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-sm font-medium text-slate-600">Filter by status:</span>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All</option>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading billing records...</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                    No bills found.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Customer</th>
                                <th className="px-4 py-3">Lot / Product</th>
                                <th className="px-4 py-3">Days × Qty × Rate</th>
                                <th className="px-4 py-3">Add. Charges</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Update Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((bill) => (
                                <tr key={bill._id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-slate-900">{bill.trader?.name || "-"}</p>
                                        <p className="text-xs text-slate-500">{bill.trader?.email}</p>
                                    </td>
                                    <td className="px-4 py-3">{bill.lot?.productName || "-"}</td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        {bill.storageDays}d × {bill.quantity} × ₹{bill.ratePerUnitPerDay}
                                    </td>
                                    <td className="px-4 py-3">₹{bill.additionalCharges || 0}</td>
                                    <td className="px-4 py-3 font-bold text-slate-900">
                                        ₹{Number(bill.totalAmount).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={bill.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <select
                                            value={bill.status}
                                            onChange={(e) => handleStatusChange(bill._id, e.target.value)}
                                            className="rounded-md border border-slate-300 px-2 py-1 text-xs outline-none"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Paid">Paid</option>
                                            <option value="Overdue">Overdue</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showGenerate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">Generate Bill</h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Storage charges and totals are calculated securely on the backend.
                        </p>
                        <form onSubmit={handleGenerateBill} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Select Lot *</label>
                                <select
                                    required
                                    value={form.lotId}
                                    onChange={(e) => {
                                        const selected = lots.find((l) => l._id === e.target.value);
                                        setForm({
                                            ...form,
                                            lotId: e.target.value,
                                            quantity: selected ? String(selected.quantity) : ""
                                        });
                                    }}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">Choose a lot</option>
                                    {lots.map((l) => (
                                        <option key={l._id} value={l._id}>
                                            {l.productName} ({l.trader?.name}) — {l.quantity} units @ ₹{l.ratePerUnitPerDay}/day
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Billed Quantity *
                                    </label>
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
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Billing / Withdrawal Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={form.withdrawalDate}
                                        onChange={(e) => setForm({ ...form, withdrawalDate: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Additional Charges (₹)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={form.additionalCharges}
                                        onChange={(e) => setForm({ ...form, additionalCharges: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
                                    <input
                                        type="text"
                                        value={form.notes}
                                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                        placeholder="Handling / packaging fee"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowGenerate(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {saving ? "Generating..." : "Generate Bill"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BillingManagement;
