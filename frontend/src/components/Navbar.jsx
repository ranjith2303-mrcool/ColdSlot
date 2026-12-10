import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getDashboardPath } from "../utils/authHelpers";

function Navbar() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    async function handleLogout() {
        await logout();
        navigate("/login");
    }

    return (
        <nav className="flex w-full items-center justify-between bg-slate-900 px-6 py-4 text-white shadow-md">
            <Link to={user ? getDashboardPath(user.role) : "/"} className="flex items-center gap-2 text-xl font-bold text-emerald-400">
                <span>ColdSlot</span>
            </Link>
            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        <span className="text-sm text-slate-300">
                            {user.name} ({user.role})
                        </span>
                        <button
                            onClick={handleLogout}
                            className="rounded-md bg-red-600 px-4 py-1.5 text-sm font-semibold hover:bg-red-700"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="text-sm font-medium hover:text-emerald-400">
                            Login
                        </Link>
                        <Link
                            to="/register"
                            className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-semibold hover:bg-emerald-700"
                        >
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
