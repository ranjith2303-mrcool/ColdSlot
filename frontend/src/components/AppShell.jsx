import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getImageUrl } from "./api";

function AppShell({ title, subtitle, navItems, accentColor = "emerald" }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
        : "CS";

    const activeClasses =
        accentColor === "blue"
            ? "bg-blue-600 text-white shadow-sm"
            : accentColor === "indigo"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-emerald-600 text-white shadow-sm";

    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
                                CS
                            </span>
                            <span className="text-lg font-bold tracking-tight text-white">ColdSlot</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
                        aria-label="Close sidebar"
                    >
                        ✕
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    isActive
                                        ? activeClasses
                                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >
                            <span className="text-base">{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="border-t border-slate-800 p-4">
                    <div className="flex items-center gap-3">
                        {user?.profilePhoto ? (
                            <img
                                src={getImageUrl(user.profilePhoto)}
                                alt={user.name}
                                className="h-10 w-10 rounded-full object-cover ring-2 ring-slate-700"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white">
                                {initials}
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">{user?.name || "User"}</p>
                            <p className="truncate text-xs capitalize text-slate-400">{user?.role || "user"}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-3 w-full rounded-lg bg-red-600/90 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-xs sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                            aria-label="Open menu"
                        >
                            ☰
                        </button>
                        <h1 className="text-lg font-bold text-slate-800 sm:text-xl">{title}</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700 sm:inline-block">
                            {user?.role} Portal
                        </span>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:hidden"
                        >
                            Logout
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AppShell;
