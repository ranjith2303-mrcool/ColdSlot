import AppShell from "../components/AppShell";

const operatorNavItems = [
    { to: "/operator", label: "Dashboard", icon: "📊", end: true },
    { to: "/operator/chambers", label: "Chambers", icon: "❄️" },
    { to: "/operator/bookings", label: "Storage Requests", icon: "📅" },
    { to: "/operator/lots", label: "Inventory & Lots", icon: "📦" },
    { to: "/operator/billing", label: "Billing", icon: "💳" },
    { to: "/operator/profile", label: "My Profile", icon: "👤" }
];

function OperatorLayout() {
    return (
        <AppShell
            title="Operations Portal"
            subtitle="ColdSlot Operator"
            navItems={operatorNavItems}
            accentColor="indigo"
        />
    );
}

export default OperatorLayout;
