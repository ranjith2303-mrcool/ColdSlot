import AppShell from "../components/AppShell";

const adminNavItems = [
    { to: "/admin", label: "Dashboard", icon: "📊", end: true },
    { to: "/admin/chambers", label: "Chambers", icon: "❄️" },
    { to: "/admin/bookings", label: "Bookings", icon: "📅" },
    { to: "/admin/lots", label: "Lots & Inventory", icon: "📦" },
    { to: "/admin/billing", label: "Billing", icon: "💳" },
    { to: "/admin/users", label: "Users", icon: "👥" },
    { to: "/admin/profile", label: "My Profile", icon: "👤" }
];

function AdminLayout() {
    return (
        <AppShell
            title="Admin Control Center"
            subtitle="ColdSlot Administration"
            navItems={adminNavItems}
            accentColor="blue"
        />
    );
}

export default AdminLayout;
