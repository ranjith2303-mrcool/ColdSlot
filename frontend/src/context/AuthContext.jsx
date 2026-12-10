import { useState, useEffect, useCallback } from "react";
import API from "../components/api";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem("user");
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [token, setToken] = useState(() => localStorage.getItem("token") || null);
    const [loading, setLoading] = useState(false);

    const updateUser = useCallback((updatedUser) => {
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
    }, []);

    const refreshProfile = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await API.get("/api/users/profile");
            if (res.data?.user) {
                updateUser(res.data.user);
            }
        } catch {
            // Handled by interceptor if 401
        } finally {
            setLoading(false);
        }
    }, [token, updateUser]);

    useEffect(() => {
        if (!token || user) return;
        let cancelled = false;
        API.get("/api/users/profile")
            .then((res) => {
                if (!cancelled && res.data?.user) {
                    updateUser(res.data.user);
                }
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [token, user, updateUser]);

    const login = (newToken, newUser) => {
        localStorage.setItem("token", newToken);
        localStorage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const logout = async () => {
        try {
            if (token) {
                await API.post("/api/users/logout");
            }
        } catch {
            // Ignore network/token errors during logout
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setToken(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, refreshProfile }}>
            {children}
        </AuthContext.Provider>
    );
}
