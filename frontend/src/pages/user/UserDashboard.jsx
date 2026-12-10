import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API, { getImageUrl } from "../../components/api";
import StatusBadge from "../../components/StatusBadge";

function UserDashboard() {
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
            setError(err.response?.data?.message || "Failed to load dashboard");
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
                if (!cancelled) setError(err.response?.data?.message || "Failed to load dashboard");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading your personal storage dashboard...</div>;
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
    const availableChambers = data?.availableChambers || [];
    const paymentHistory = data?.paymentHistory || [];

    return (
        <div className="space-y-6">
            {/* Personal Welcome Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-700 p-6 text-white shadow-md">
                <div className="flex items-center gap-4">
                    {profile.profilePhoto ? (
                        <img
                            src={getImageUrl(profile.profilePhoto)}
                            alt={profile.name}
                            className="h-16 w-16 rounded-full border-2 border-white/60 object-cover"
                        />
                    ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-xl font-bold">
                            {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
                        </div>
                    )}
                    <div>
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide">
                            Personal Account
                        </span>
                        <h2 className="mt-1 text-2xl font-bold">Hello, {profile.name || "User"}</h2>
                        <p className="text-sm text-sky-100">
                            {profile.email} {profile.address ? `· ${profile.address}` : ""}
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link
                        to="/user/bookings"
                        className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-xs hover:bg-sky-50"
                    >
                        + Book a Cold Slot
                    </Link>
                    <Link
                        to="/user/profile"
                        className="rounded-lg border border-white/40 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                        Manage Profile
                    </Link>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">My Bookings</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.myBookings ?? 0}</p>
                    <p className="mt-1 text-xs text-blue-600">
                        {stats.activeBookings ?? 0} active · {stats.pendingBookings ?? 0} pending
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Stored Items</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.myLots ?? 0}</p>
                    <p className="mt-1 text-xs text-slate-500">{stats.storedLots ?? 0} currently in cold storage</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Pending Bills</p>
                    <p className="mt-2 text-2xl font-bold text-amber-600">
                        ₹{Number(stats.pendingBillsAmount || 0).toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{stats.pendingBillsCount ?? 0} unpaid invoice(s)</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Total Paid</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-600">
                        ₹{Number(stats.totalPaidAmount || 0).toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Settled storage fees</p>
                </div>
            </div>

            {/* Available Cold Chambers Showcase */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-bold text-slate-800">Available Cold Chambers</h3>
                        <p className="text-xs text-slate-500">Ready-to-book temperature-controlled rooms</p>
                    </div>
                    <Link to="/user/bookings" className="text-xs font-semibold text-blue-600 hover:underline">
                        Book a slot →
                    </Link>
                </div>
                {availableChambers.length === 0 ? (
                    <p className="py-4 text-center text-sm text-slate-500">No chambers currently available.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {availableChambers.map((ch) => (
                            <div
                                key={ch._id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">
                                            {ch.zoneType}
                                        </span>
                                        <span className="text-xs font-bold text-slate-700">{ch.temperature}°C</span>
                                    </div>
                                    <h4 className="mt-2 font-bold text-slate-900">{ch.chamberName}</h4>
                                    <p className="mt-1 text-xs text-slate-600">
                                        Available: <span className="font-semibold">{ch.availableCapacity}</span> /{" "}
                                        {ch.capacity} units
                                    </p>
                                </div>
                                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5">
                                    <span className="text-xs font-bold text-blue-700">
                                        ₹{ch.ratePerUnitPerDay}/unit/day
                                    </span>
                                    <Link
                                        to="/user/bookings"
                                        className="text-xs font-semibold text-blue-600 hover:underline"
                                    >
                                        Reserve
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bookings & Payment History */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-800">My Recent Bookings</h3>
                        <Link to="/user/bookings" className="text-xs font-semibold text-blue-600 hover:underline">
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
                                            {b.chamber?.chamberName || "Chamber"}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {b.quantity} units · {new Date(b.startDate).toLocaleDateString()} –{" "}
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
                        <h3 className="text-base font-bold text-slate-800">Payment History</h3>
                        <Link to="/user/billing" className="text-xs font-semibold text-blue-600 hover:underline">
                            View all
                        </Link>
                    </div>
                    {paymentHistory.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">No bills recorded yet.</p>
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
                                            {bill.storageDays} days · {new Date(bill.billingDate).toLocaleDateString()}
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

export default UserDashboard;
