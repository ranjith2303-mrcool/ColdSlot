import { useState, useEffect } from "react";
import API from "../components/api";
function Profile({ token }) {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        age: ""
    });
    const [message, setMessage] = useState("");
    useEffect(() => {
        getProfile();
    }, []);
    async function getProfile() {
        try {
            const response = await API.get("/api/users/profile", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setProfile({
                name: response.data.user.name,
                email: response.data.user.email,
                age: response.data.user.age
            });
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to fetch profile");
        }
    }
    function handleChange(e) {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    }
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const response = await API.put("/api/users/profile", profile, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setProfile({
                name: response.data.user.name,
                email: response.data.user.email,
                age: response.data.user.age
            });
            setMessage("Profile updated successfully");
        } catch (error) {
            setMessage(error.response?.data?.message || "Profile update failed");
        }
    }
    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-lg mx-auto bg-white p-6 rounded-lg shadow">
                <h2 className="text-2xl font-bold mb-6"> My Profile </h2>
                <form onSubmit={handleSubmit}>
                    <label className="block mb-2">Name</label>
                    <input type="text" name="name" value={profile.name} onChange={handleChange} className="w-full border p-2 rounded mb-4"/>
                    <label className="block mb-2">Email</label>
                    <input type="email" name="email" value={profile.email} onChange={handleChange} className="w-full border p-2 rounded mb-4"/>
                    <label className="block mb-2">Age</label>
                    <input type="number" name="age" value={profile.age} onChange={handleChange} className="w-full border p-2 rounded mb-4"/>
                    <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"> Update Profile</button>
                </form>
                <p className="mt-4 text-center text-green-600">{message}</p>
            </div>
        </div>
    );
}
export default Profile;