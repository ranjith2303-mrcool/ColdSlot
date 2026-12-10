import { useState, useEffect } from "react";
import API, { getImageUrl } from "../components/api";
import { useAuth } from "../context/useAuth";

function Profile() {
    const { updateUser } = useAuth();
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        age: "",
        phone: "",
        address: "",
        role: "",
        profilePhoto: ""
    });
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        let cancelled = false;
        API.get("/api/users/profile")
            .then((response) => {
                if (cancelled) return;
                const u = response.data.user;
                setProfile({
                    name: u.name || "",
                    email: u.email || "",
                    age: u.age || "",
                    phone: u.phone || "",
                    address: u.address || "",
                    role: u.role || "",
                    profilePhoto: u.profilePhoto || ""
                });
                updateUser(u);
            })
            .catch((error) => {
                if (!cancelled) {
                    setMessage({
                        type: "error",
                        text: error.response?.data?.message || "Unable to fetch profile"
                    });
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [updateUser]);

    function handleChange(e) {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    }

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
        if (!allowedTypes.includes(file.type)) {
            setMessage({ type: "error", text: "Only JPG, PNG, WEBP, or GIF images are allowed." });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setMessage({ type: "error", text: "Image size must be under 5MB." });
            return;
        }

        setMessage({ type: "", text: "" });
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    }

    async function handlePhotoUpload() {
        if (!photoFile) return;
        setUploading(true);
        setMessage({ type: "", text: "" });
        try {
            const formData = new FormData();
            formData.append("photo", photoFile);

            const response = await API.post("/api/users/profile/photo", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            const updated = response.data.user;
            setProfile((prev) => ({ ...prev, profilePhoto: updated.profilePhoto || "" }));
            updateUser(updated);
            setPhotoFile(null);
            setPhotoPreview("");
            setMessage({ type: "success", text: "Profile photo uploaded successfully." });
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Photo upload failed"
            });
        } finally {
            setUploading(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: "", text: "" });
        try {
            const response = await API.put("/api/users/profile", {
                name: profile.name,
                email: profile.email,
                age: Number(profile.age),
                phone: profile.phone,
                address: profile.address
            });
            const updated = response.data.user;
            setProfile((prev) => ({
                ...prev,
                name: updated.name,
                email: updated.email,
                age: updated.age,
                phone: updated.phone || "",
                address: updated.address || ""
            }));
            updateUser(updated);
            setMessage({ type: "success", text: "Profile updated successfully." });
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Profile update failed"
            });
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading profile...</div>;
    }

    const displayPhoto = photoPreview || getImageUrl(profile.profilePhoto);

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
                <p className="text-sm text-slate-500">Manage your personal details and profile photo</p>
            </div>

            {message.text && (
                <div
                    className={`rounded-lg border px-4 py-3 text-sm ${
                        message.type === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                    }`}
                >
                    {message.text}
                </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="mb-4 text-base font-semibold text-slate-800">Profile Photo</h3>
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                    {displayPhoto ? (
                        <img
                            src={displayPhoto}
                            alt={profile.name}
                            className="h-24 w-24 rounded-full border border-slate-200 object-cover"
                        />
                    ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200 text-2xl font-bold text-slate-600">
                            {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleFileChange}
                            className="text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
                        />
                        <p className="text-xs text-slate-500">JPG, PNG, WEBP, or GIF up to 5MB (stored locally).</p>
                        {photoFile && (
                            <button
                                type="button"
                                onClick={handlePhotoUpload}
                                disabled={uploading}
                                className="w-fit rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {uploading ? "Uploading..." : "Upload Selected Photo"}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="mb-4 text-base font-semibold text-slate-800">Account Details</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={profile.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={profile.email}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Age</label>
                        <input
                            type="number"
                            name="age"
                            min="18"
                            value={profile.age}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
                        <input
                            type="text"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            placeholder="+1 555-0100"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-sm font-medium text-slate-700">Address</label>
                        <input
                            type="text"
                            name="address"
                            value={profile.address}
                            onChange={handleChange}
                            placeholder="Street, City, State"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                    <span className="text-xs font-medium capitalize text-slate-500">Role: {profile.role}</span>
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Profile;
