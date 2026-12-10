import { useEffect, useState } from "react";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";

function MyBills() {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        API.get("/api/billings/my-bills")
            .then((res) => {
                if (!cancelled) setBills(res.data.data || []);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.response?.data?.message || "Failed to fetch your bills");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const filtered = bills.filter((b) => !statusFilter || b.status === statusFilter);
    const pendingSum = bills
        .filter((b) => ["Pending", "Overdue"].includes(b.status))
        .reduce((sum, b) => sum + b.totalAmount, 0);
    const paidSum = bills.filter((b) => b.status === "Paid").reduce((sum, b) => sum + b.totalAmount, 0);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">My Bills & Payment History</h2>
                <p className="text-sm text-slate-500">View your storage invoices and payment records</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Total Invoices</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{bills.length}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Pending / Overdue</p>
                    <p className="mt-1 text-2xl font-bold text-amber-600">₹{pendingSum.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Paid Total</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-600">₹{paidSum.toLocaleString()}</p>
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-sm font-medium text-slate-600">Status:</span>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none"
                >
                    <option value="">All</option>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading your bills...</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                    No bills found.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Lot / Product</th>
                                <th className="px-4 py-3">Days</th>
                                <th className="px-4 py-3">Storage Fee</th>
                                <th className="px-4 py-3">Add. Charges</th>
                                <th className="px-4 py-3">Total Amount</th>
                                <th className="px-4 py-3">Billing Date</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((bill) => (
                                <tr key={bill._id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 font-semibold text-slate-900">
                                        {bill.lot?.productName || "Storage Lot"}
                                    </td>
                                    <td className="px-4 py-3">{bill.storageDays} days</td>
                                    <td className="px-4 py-3">₹{Number(bill.storageCharges || 0).toLocaleString()}</td>
                                    <td className="px-4 py-3">₹{Number(bill.additionalCharges || 0).toLocaleString()}</td>
                                    <td className="px-4 py-3 font-bold text-slate-900">
                                        ₹{Number(bill.totalAmount).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        {new Date(bill.billingDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={bill.status} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default MyBills;
