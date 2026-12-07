import { Link, useNavigate } from "react-router-dom";
function Navbar(){
    const navigate=useNavigate();
    const user=JSON.parse(localStorage.getItem("user"));
    function handleLogout(){
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    }
    return(
        <div className="flex w-full items-center justify-between bg-gray-900 px-6 py-4 text-white shadow-md">
            <h1 className="text-2xl font-bold text-green-400">ColdSlot </h1>
            <div className="flex items-center gap-6">
                {user && user.role === "admin" && (
                    <>
                        <Link to="/admin" className="hover:text-green-400">Dashboard</Link>
                        <Link to="/admin/chambers" className="hover:text-green-400">Chambers</Link>
                        <Link to="/admin/bookings" className="hover:text-green-400">Bookings</Link>
                        <Link to="/admin/users" className="hover:text-green-400">Users</Link>
                        <Link to="/admin/billing" className="hover:text-green-400">Billing</Link>
                    </>
                )}
                {user&&user.role==="operator"&&(
                    <>
                        <Link to="/operator" className="hover:text-green-400">Dashboard</Link>
                        <Link to="/operator/bookings" className="hover:text-green-400">Bookings</Link>
                        <Link to="/operator/lots" className="hover:text-green-400">Lots</Link>
                    </>
                )}
                {user&&user.role==="trader" &&(
                    <>
                        <Link to="/trader" className="hover:text-green-400">Dashboard</Link>
                        <Link to="/trader/bookings" className="hover:text-green-400">My Bookings</Link>
                        <Link to="/trader/lots" className="hover:text-green-400">My Lots</Link>
                        <Link to="/trader/billing" className="hover:text-green-400">My Bills</Link>
                    </>
                )}
            </div>
            <div className="flex items-center gap-4">
                {user?(
                    <>
                        <p>{user.name}</p>
                        <button onClick={handleLogout} className="rounded-md bg-red-500 px-4 py-2 font-semibold hover:bg-red-600"> Logout </button>
                    </>):(
                    <>
                        <Link to="/login" className="hover:text-green-400">Login</Link>
                        <Link to="/register" className="rounded-md bg-green-600 px-4 py-2 hover:bg-green-700"> Register </Link>
                    </>
                )}
            </div>
        </div>
    );
}
export default Navbar;