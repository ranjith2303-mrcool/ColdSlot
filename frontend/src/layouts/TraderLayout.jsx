import AppShell from "../components/AppShell";

const traderNavItems = [
    { to: "/trader", label: "Trader Hub", icon: "📈", end: true },
    { to: "/trader/bookings", label: "Commercial Bookings", icon: "📅" },
    { to: "/trader/lots", label: "Commodity Lots", icon: "📦" },
    { to: "/trader/billing", label: "Invoices & Ledger", icon: "🧾" },
    { to: "/trader/profile", label: "Trader Profile", icon: "👤" }
];

function TraderLayout() {
    return (
        <AppShell
            title="Trader Commercial Hub"
            subtitle="ColdSlot Wholesale"
            navItems={traderNavItems}
            accentColor="emerald"
        />
    );
}

export default TraderLayout;
