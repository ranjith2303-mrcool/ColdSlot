import { useEffect, useState, useCallback } from "react";
import API from "../../components/api";
import ConfirmDialog from "../../components/ConfirmDialog";

function UserDetails() {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [editUser, setEditUser] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [saving, setSaving] = useState(false);

    const fetchUsers = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const res = await API.get("/api/users", {
                params: { q: search, role: roleFilter, page, limit: 10 }
            });
            setUsers(res.data.data || []);
            setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load users" });
        } finally {
            setLoading(false);
        }
    }, [search, roleFilter]);

    useEffect(() => {
        let cancelled = false;
        API.get("/api/users", {
            params: { q: search, role: roleFilter, page: 1, limit: 10 }
        })
            .then((res) => {
                if (cancelled) return;
                setUsers(res.data.data || []);
                setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
            })
            .catch((err) => {
                if (!cancelled) {
                    setFeedback({ type: "error", text: err.response?.data?.message || "Failed to load users" });
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roleFilter]);

    async function handleSaveUser(e) {
        e.preventDefault();
        if (!editUser) return;
        setSaving(true);
        setFeedback({ type: "", text: "" });
        try {
            await API.put(`/api/users/${editUser._id}`, {
                name: editUser.name,
                email: editUser.email,
                age: Number(editUser.age),
                role: editUser.role,
                isActive: editUser.isActive
            });
            setFeedback({ type: "success", text: "User updated successfully." });
            setEditUser(null);
            fetchUsers(pagination.page);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to update user" });
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteUser() {
        if (!deleteTarget) return;
        setSaving(true);
        try {
            await API.delete(`/api/users/${deleteTarget._id}`);
            setFeedback({ type: "success", text: "User deleted successfully." });
            setDeleteTarget(null);
            fetchUsers(pagination.page);
        } catch (err) {
            setFeedback({ type: "error", text: err.response?.data?.message || "Failed to delete user" });
            setDeleteTarget(null);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
                <p className="text-sm text-slate-500">Manage registered users, roles, and account status</p>
            </div>

            {feedback.text && (
                <div
                    className={`rounded-lg border px-4 py-3 text-sm ${
                        feedback.type === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                    }`}
                >
                    {feedback.text}
                </div>
            )}

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    fetchUsers(1);
                }}
                className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="operator">Operator</option>
                    <option value="trader">Trader</option>
                    <option value="user">User</option>
                </select>
                <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                    Search
                </button>
            </form>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading users...</div>
            ) : users.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                    No users found.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Age</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map((u) => (
                                <tr key={u._id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 font-semibold text-slate-900">{u.name}</td>
                                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                                    <td className="px-4 py-3">{u.age}</td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                u.isActive !== false
                                                    ? "bg-emerald-100 text-emerald-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {u.isActive !== false ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="inline-flex gap-2">
                                            <button
                                                onClick={() => setEditUser({ ...u })}
                                                className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setDeleteTarget(u)}
                                                className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
                            <span>
                                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                            </span>
                            <div className="flex gap-2">
                                <button
                                    disabled={pagination.page <= 1}
                                    onClick={() => fetchUsers(pagination.page - 1)}
                                    className="rounded border border-slate-300 px-3 py-1 disabled:opacity-40"
                                >
                                    Prev
                                </button>
                                <button
                                    disabled={pagination.page >= pagination.totalPages}
                                    onClick={() => fetchUsers(pagination.page + 1)}
                                    className="rounded border border-slate-300 px-3 py-1 disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {editUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">Edit User</h3>
                        <form onSubmit={handleSaveUser} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editUser.name}
                                    onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={editUser.email}
                                    onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Role</label>
                                    <select
                                        value={editUser.role}
                                        onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        <option value="user">User</option>
                                        <option value="trader">Trader</option>
                                        <option value="operator">Operator</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                                    <select
                                        value={editUser.isActive !== false ? "true" : "false"}
                                        onChange={(e) =>
                                            setEditUser({ ...editUser, isActive: e.target.value === "true" })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        <option value="true">Active</option>
                                        <option value="false">Inactive</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditUser(null)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Delete User"
                message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.email})?`}
                confirmText="Delete User"
                loading={saving}
                onConfirm={handleDeleteUser}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default UserDetails;
