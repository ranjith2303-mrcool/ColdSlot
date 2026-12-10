import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../components/api";
import StatusBadge from "../../components/StatusBadge";

function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDashboard();
    }, []);

    async function fetchDashboard() {
        setLoading(true);
        setError("");
        try {
            const res = await API.get("/api/dashboard/admin");
            setData(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading dashboard metrics...</div>;
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                <p className="font-semibold">{error}</p>
                <button
                    onClick={fetchDashboard}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    const stats = data?.stats || {};
    const recentBookings = data?.recentBookings || [];
    const chambers = data?.chambers || [];

    const cards = [
        { label: "Total Users", value: stats.totalUsers ?? 0, sub: "Registered accounts", color: "border-l-blue-500" },
        {
            label: "Chambers",
            value: `${stats.availableChambers ?? 0} / ${stats.totalChambers ?? 0}`,
            sub: "Available / Total",
            color: "border-l-cyan-500"
        },
        {
            label: "Bookings",
            value: stats.totalBookings ?? 0,
            sub: `${stats.activeBookings ?? 0} active · ${stats.pendingBookings ?? 0} pending`,
            color: "border-l-indigo-500"
        },
        { label: "Total Lots", value: stats.totalLots ?? 0, sub: "Tracked inventory lots", color: "border-l-amber-500" },
        {
            label: "Total Revenue",
            value: `₹${Number(stats.revenue || 0).toLocaleString()}`,
            sub: `Pending: ₹${Number(stats.pendingRevenue || 0).toLocaleString()}`,
            color: "border-l-emerald-500"
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Dashboard Overview</h2>
                    <p className="text-sm text-slate-500">Live cold storage operations and revenue metrics</p>
                </div>
                <button
                    onClick={fetchDashboard}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                    Refresh Data
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className={`rounded-xl border border-slate-200 border-l-4 ${card.color} bg-white p-5 shadow-xs`}
                    >
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
                        <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
                        <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-800">Recent Bookings</h3>
                        <Link to="bookings" className="text-xs font-semibold text-blue-600 hover:underline">
                            View all
                        </Link>
                    </div>
                    {recentBookings.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">No bookings recorded yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                        <th className="py-2.5 pr-4">Customer</th>
                                        <th className="py-2.5 pr-4">Chamber</th>
                                        <th className="py-2.5 pr-4">Qty</th>
                                        <th className="py-2.5 pr-4">Dates</th>
                                        <th className="py-2.5">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recentBookings.map((b) => (
                                        <tr key={b._id} className="hover:bg-slate-50">
                                            <td className="py-3 pr-4">
                                                <p className="font-medium text-slate-800">{b.trader?.name || "Unknown"}</p>
                                                <p className="text-xs text-slate-500">{b.trader?.email}</p>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-700">{b.chamber?.chamberName || "-"}</td>
                                            <td className="py-3 pr-4 font-medium">{b.quantity}</td>
                                            <td className="py-3 pr-4 text-xs text-slate-500">
                                                {new Date(b.startDate).toLocaleDateString()} –{" "}
                                                {new Date(b.endDate).toLocaleDateString()}
                                            </td>
                                            <td className="py-3">
                                                <StatusBadge status={b.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-800">Chamber Capacity</h3>
                        <Link to="chambers" className="text-xs font-semibold text-blue-600 hover:underline">
                            Manage
                        </Link>
                    </div>
                    {chambers.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">No chambers added yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {chambers.slice(0, 5).map((ch) => {
                                const used = ch.capacity - ch.availableCapacity;
                                const pct = ch.capacity > 0 ? Math.round((used / ch.capacity) * 100) : 0;
                                return (
                                    <div key={ch._id}>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-slate-800">{ch.chamberName}</span>
                                            <span className="text-slate-500">
                                                {used}/{ch.capacity} ({pct}%)
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${
                                                    pct >= 90 ? "bg-red-500" : pct >= 60 ? "bg-amber-500" : "bg-emerald-500"
                                                }`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;
