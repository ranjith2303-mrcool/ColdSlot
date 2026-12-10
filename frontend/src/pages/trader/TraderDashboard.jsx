import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API, { getImageUrl } from "../../components/api";
import StatusBadge from "../../components/StatusBadge";

function getExpiryTag(expiryDate) {
    if (!expiryDate) return null;
    const diffDays = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: "Expired", cls: "bg-red-100 text-red-800" };
    if (diffDays <= 14) return { label: `${diffDays}d left`, cls: "bg-amber-100 text-amber-800" };
    return { label: `${diffDays}d left`, cls: "bg-emerald-100 text-emerald-800" };
}

function TraderDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchDashboard() {
        setLoading(true);
        setError("");
        try {
            const res = await API.get("/api/dashboard/user");
            setData(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load trader hub");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        API.get("/api/dashboard/user")
            .then((res) => {
                if (!cancelled) setData(res.data.data);
            })
            .catch((err) => {
                if (!cancelled) setError(err.response?.data?.message || "Failed to load trader hub");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading Trader Commercial Hub...</div>;
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                <p className="font-semibold">{error}</p>
                <button
                    onClick={fetchDashboard}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                    Retry
                </button>
            </div>
        );
    }

    const stats = data?.stats || {};
    const profile = data?.profile || {};
    const recentBookings = data?.recentBookings || [];
    const myLots = data?.myLots || [];
    const paymentHistory = data?.paymentHistory || [];

    return (
        <div className="space-y-6">
            {/* Commercial Trader Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-emerald-900 p-6 text-white shadow-md">
                <div className="flex items-center gap-4">
                    {profile.profilePhoto ? (
                        <img
                            src={getImageUrl(profile.profilePhoto)}
                            alt={profile.name}
                            className="h-16 w-16 rounded-full border-2 border-emerald-400 object-cover"
                        />
                    ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-xl font-bold text-emerald-300 ring-2 ring-emerald-400/50">
                            {profile.name ? profile.name.charAt(0).toUpperCase() : "T"}
                        </div>
                    )}
                    <div>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                            Wholesale Trader Hub
                        </span>
                        <h2 className="mt-1 text-2xl font-bold">{profile.name || "Trader"}</h2>
                        <p className="text-sm text-slate-300">
                            {profile.email} {profile.phone ? `· ${profile.phone}` : ""}
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link
                        to="/trader/bookings"
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                        + Reserve Bulk Space
                    </Link>
                    <Link
                        to="/trader/lots"
                        className="rounded-lg border border-emerald-400/40 px-4 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-800/40"
                    >
                        + Register Lot
                    </Link>
                </div>
            </div>

            {/* Trader Commercial KPI Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Stored Volume</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalStoredUnits ?? 0} units</p>
                    <p className="mt-1 text-xs text-slate-500">{stats.totalStoredWeight ?? 0} kg active stock</p>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Active Contracts</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.activeBookings ?? 0}</p>
                    <p className="mt-1 text-xs text-slate-500">
                        {stats.myBookings ?? 0} total · {stats.pendingBookings ?? 0} pending
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Commodity Lots</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.myLots ?? 0}</p>
                    <p className="mt-1 text-xs text-slate-500">{stats.storedLots ?? 0} currently stored</p>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Outstanding Payables</p>
                    <p className="mt-2 text-2xl font-bold text-amber-600">
                        ₹{Number(stats.pendingBillsAmount || 0).toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{stats.pendingBillsCount ?? 0} open invoice(s)</p>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-teal-600 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Settled Spend</p>
                    <p className="mt-2 text-2xl font-bold text-teal-700">
                        ₹{Number(stats.totalPaidAmount || 0).toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Paid to ColdSlot</p>
                </div>
            </div>

            {/* Commodity Lot & Expiry Monitor */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-bold text-slate-800">Commodity Lot & Expiry Monitor</h3>
                        <p className="text-xs text-slate-500">Live chamber conditions and shelf-life tracking for your stock</p>
                    </div>
                    <Link to="/trader/lots" className="text-xs font-semibold text-emerald-600 hover:underline">
                        Manage all lots →
                    </Link>
                </div>
                {myLots.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">No commodity lots registered yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="py-2.5 pr-4">Commodity</th>
                                    <th className="py-2.5 pr-4">Chamber / Temp</th>
                                    <th className="py-2.5 pr-4">Quantity / Weight</th>
                                    <th className="py-2.5 pr-4">Shelf Life</th>
                                    <th className="py-2.5">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {myLots.map((lot) => {
                                    const exp = getExpiryTag(lot.expiryDate);
                                    return (
                                        <tr key={lot._id} className="hover:bg-slate-50">
                                            <td className="py-3 pr-4 font-semibold text-slate-900">{lot.productName}</td>
                                            <td className="py-3 pr-4 text-xs text-slate-600">
                                                <span className="font-semibold text-slate-800">
                                                    {lot.chamber?.chamberName || "-"}
                                                </span>{" "}
                                                ({lot.chamber?.zoneType}, {lot.chamber?.temperature}°C)
                                            </td>
                                            <td className="py-3 pr-4">
                                                {lot.quantity} units {lot.weight > 0 ? `(${lot.weight} kg)` : ""}
                                            </td>
                                            <td className="py-3 pr-4">
                                                {exp ? (
                                                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${exp.cls}`}>
                                                        {exp.label}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-slate-400">No expiry set</span>
                                                )}
                                            </td>
                                            <td className="py-3">
                                                <StatusBadge status={lot.status} />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Contracts & Invoice Ledger */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-800">Commercial Space Contracts</h3>
                        <Link to="/trader/bookings" className="text-xs font-semibold text-emerald-600 hover:underline">
                            View all
                        </Link>
                    </div>
                    {recentBookings.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">No bookings yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {recentBookings.map((b) => (
                                <div
                                    key={b._id}
                                    className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                                >
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            {b.chamber?.chamberName || "Chamber"} · {b.quantity} units
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            ₹{b.chamber?.ratePerUnitPerDay ?? "-"}/unit/day ·{" "}
                                            {new Date(b.startDate).toLocaleDateString()} –{" "}
                                            {new Date(b.endDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <StatusBadge status={b.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-800">Invoice & Settlement Ledger</h3>
                        <Link to="/trader/billing" className="text-xs font-semibold text-emerald-600 hover:underline">
                            View all
                        </Link>
                    </div>
                    {paymentHistory.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">No invoices yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {paymentHistory.map((bill) => (
                                <div
                                    key={bill._id}
                                    className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                                >
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            {bill.lot?.productName || "Storage Lot"} — ₹
                                            {Number(bill.totalAmount).toLocaleString()}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {bill.storageDays} days × {bill.quantity} units ·{" "}
                                            {new Date(bill.billingDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <StatusBadge status={bill.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TraderDashboard;
