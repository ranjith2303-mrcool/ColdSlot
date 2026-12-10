import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { RegisterSchema } from "../components/formschema/RegisterSchema";
import API from "../components/api";

function Register() {
    const navigate = useNavigate();
    const [errorMsg, setErrorMsg] = useState("");
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(RegisterSchema),
        defaultValues: {
            role: "trader"
        }
    });

    async function onSubmit(data) {
        setErrorMsg("");
        setLoading(true);
        try {
            await API.post("/api/users/register", data);
            navigate("/login", {
                state: {
                    email: data.email,
                    message: "Registration successful! Please sign in."
                }
            });
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
                <div className="mb-6 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white">
                        CS
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Create ColdSlot Account</h2>
                    <p className="mt-1 text-sm text-slate-500">Join the Cold Storage Management System</p>
                </div>

                {errorMsg && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
                            Full Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            placeholder="Enter your full name"
                            {...register("name")}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                        />
                        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            {...register("email")}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                        />
                        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                placeholder="Min 8 chars"
                                {...register("password")}
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                            />
                            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
                        </div>

                        <div>
                            <label htmlFor="age" className="mb-1 block text-sm font-medium text-slate-700">
                                Age
                            </label>
                            <input
                                id="age"
                                type="number"
                                min="18"
                                placeholder="18+"
                                {...register("age")}
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                            />
                            {errors.age && <p className="mt-1 text-xs text-red-600">{errors.age.message}</p>}
                        </div>
                    </div>

                    <div>
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">Register as</span>
                        <div className="flex flex-wrap gap-4">
                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input type="radio" value="trader" {...register("role")} className="accent-emerald-600" />
                                Trader
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input type="radio" value="user" {...register("role")} className="accent-emerald-600" />
                                User
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input type="radio" value="operator" {...register("role")} className="accent-emerald-600" />
                                Operator
                            </label>
                        </div>
                        {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-emerald-600 hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
