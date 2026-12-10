import "./App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";

import AdminLayout from "./layouts/AdminLayout";
import OperatorLayout from "./layouts/OperatorLayout";
import TraderLayout from "./layouts/TraderLayout";
import UserLayout from "./layouts/UserLayout";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ChambersManagement from "./pages/admin/ChambersManagement";
import BookingsManagement from "./pages/admin/BookingsManagement";
import LotsOverview from "./pages/admin/LotsOverview";
import BillingManagement from "./pages/admin/BillingManagement";
import UserDetails from "./pages/admin/UserDetails";

import OperatorDashboard from "./pages/operator/OperatorDashboard";

import TraderDashboard from "./pages/trader/TraderDashboard";
import StorageBooking from "./pages/trader/StorageBooking";
import MyLots from "./pages/trader/MyLots";
import MyBills from "./pages/trader/MyBills";
import UserDashboard from "./pages/user/UserDashboard";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Admin Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<AdminDashboard />} />
                            <Route path="chambers" element={<ChambersManagement />} />
                            <Route path="bookings" element={<BookingsManagement />} />
                            <Route path="lots" element={<LotsOverview />} />
                            <Route path="billing" element={<BillingManagement />} />
                            <Route path="users" element={<UserDetails />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>
                    </Route>

                    {/* Operator Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["operator", "admin"]} />}>
                        <Route path="/operator" element={<OperatorLayout />}>
                            <Route index element={<OperatorDashboard />} />
                            <Route path="chambers" element={<ChambersManagement />} />
                            <Route path="bookings" element={<BookingsManagement />} />
                            <Route path="lots" element={<LotsOverview />} />
                            <Route path="billing" element={<BillingManagement />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>
                    </Route>

                    {/* Trader Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["trader"]} />}>
                        <Route path="/trader" element={<TraderLayout />}>
                            <Route index element={<TraderDashboard />} />
                            <Route path="bookings" element={<StorageBooking />} />
                            <Route path="lots" element={<MyLots />} />
                            <Route path="billing" element={<MyBills />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>
                    </Route>

                    {/* User Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
                        <Route path="/user" element={<UserLayout />}>
                            <Route index element={<UserDashboard />} />
                            <Route path="bookings" element={<StorageBooking />} />
                            <Route path="lots" element={<MyLots />} />
                            <Route path="billing" element={<MyBills />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>
                    </Route>

                    {/* Legacy direct routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/myLots" element={<Navigate to="/trader/lots" replace />} />
                        <Route path="/storageBookings" element={<Navigate to="/trader/bookings" replace />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
