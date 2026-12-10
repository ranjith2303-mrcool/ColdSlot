import AppShell from "../components/AppShell";

const userNavItems = [
    { to: "/user", label: "My Dashboard", icon: "🏠", end: true },
    { to: "/user/bookings", label: "Book Cold Slot", icon: "❄️" },
    { to: "/user/lots", label: "My Stored Items", icon: "📦" },
    { to: "/user/billing", label: "My Bills & History", icon: "💳" },
    { to: "/user/profile", label: "My Profile", icon: "👤" }
];

function UserLayout() {
    return (
        <AppShell
            title="Personal Storage Portal"
            subtitle="ColdSlot User"
            navItems={userNavItems}
            accentColor="blue"
        />
    );
}

export default UserLayout;
