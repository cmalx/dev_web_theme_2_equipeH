import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

function decodeJwtPayload(token) {
    if (!token) return null;
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [user, setUser] = useState(undefined);

    useEffect(() => {
        if (!token) {
            setUser(null);
            localStorage.removeItem("token");
            return;
        }
        const payload = decodeJwtPayload(token);
        if (!payload || !payload.sub) {
            setUser(null);
            localStorage.removeItem("token");
            setToken(null);
            return;
        }
        
        fetch(`http://localhost:3000/api/users/${payload.sub}`, {
            headers: { authorization: `Bearer ${token}` }
        })
            .then((response) => {
                if (!response.ok) throw new Error("Token invalide");
                return response.json();
            })
            .then((data) => {
                setUser(data);
                localStorage.setItem("token", token);
            })
            .catch(() => {
                setUser(null);
                localStorage.removeItem("token");
                setToken(null);
            });
    }, [token]);

    async function login(email, password) {
        const response = await fetch("http://localhost:3000/api/security/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        if (!response.ok) throw new Error("Identifiants invalides");
        const data = await response.json();
        if (!data.token) throw new Error("Token manquant dans la réponse");
        setToken(data.token);
    }

    function logout() {
        setToken(null);
    }

    const value = { token, user, login, logout, isAdmin: user?.role === "admin" };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth doit être utilisé dans un <AuthProvider>");
    return ctx;
}