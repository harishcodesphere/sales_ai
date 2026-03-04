/* ═══════════════════════════════════════════════════
   AuthContext — user auth state, login/logout
   ═══════════════════════════════════════════════════ */

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import axios from "axios";

export interface AuthUser {
    user_id: number;
    username: string;
    first_name: string;
    last_name: string;
    role: "Admin" | "Dev" | "User";
    token: string;
}

interface AuthContextValue {
    user: AuthUser | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
    user: null,
    loading: true,
    login: async () => { },
    logout: async () => { },
});

const TOKEN_KEY = "tai_auth_token";
const USER_KEY = "tai_auth_user";

function getStoredUser(): AuthUser | null {
    try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    // Restore session on mount
    useEffect(() => {
        const stored = getStoredUser();
        if (stored?.token) {
            // Verify token is still valid
            axios
                .get("/api/auth/me", {
                    headers: { Authorization: `Bearer ${stored.token}` },
                })
                .then(() => setUser(stored))
                .catch(() => {
                    localStorage.removeItem(TOKEN_KEY);
                    localStorage.removeItem(USER_KEY);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (username: string, password: string) => {
        const res = await axios.post<{
            token: string;
            user_id: number;
            username: string;
            first_name: string;
            last_name: string;
            role: string;
        }>("/api/auth/login", { username, password });

        const authUser: AuthUser = {
            user_id: res.data.user_id,
            username: res.data.username,
            first_name: res.data.first_name,
            last_name: res.data.last_name,
            role: res.data.role as "Admin" | "Dev" | "User",
            token: res.data.token,
        };

        localStorage.setItem(TOKEN_KEY, authUser.token);
        localStorage.setItem(USER_KEY, JSON.stringify(authUser));
        setUser(authUser);

        // Add default auth header for axios
        axios.defaults.headers.common["Authorization"] = `Bearer ${authUser.token}`;
    };

    const logout = async () => {
        if (user?.token) {
            try {
                await axios.post(
                    "/api/auth/logout",
                    {},
                    { headers: { Authorization: `Bearer ${user.token}` } }
                );
            } catch { /* ignore */ }
        }
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        delete axios.defaults.headers.common["Authorization"];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
