import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import api from "../services/api";

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(
        () => sessionStorage.getItem("krikbuzzToken") || ""
    );

    useEffect(() => {

        if (!token) return;

        const controller = new AbortController();

        api.get("/auth/me", {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal: controller.signal
        })
        .then(response => {
            if (!controller.signal.aborted) {
                setUser(response.data.user);
            }
        })
        .catch(() => {
            if (!controller.signal.aborted) {
                sessionStorage.removeItem("krikbuzzToken");
                setToken("");
                setUser(null);
            }
        });

        return () => controller.abort();

    }, [token]);

    const saveSession = (data) => {

        sessionStorage.setItem("krikbuzzToken", data.token);

        setToken(data.token);
        setUser(data.user);
    };

    const login = async (credentials) => {

        const response = await api.post(
            "/auth/login",
            credentials
        );

        saveSession(response.data);

        return response.data.user;
    };

    const signup = async (details) => {

        const response = await api.post(
            "/auth/signup",
            details
        );

        saveSession(response.data);

        return response.data.user;
    };

    const logout = () => {

        sessionStorage.removeItem("krikbuzzToken");

        setUser(null);
        setToken("");
    };

    return (
        <AuthContext.Provider
            value={{ user, token, login, signup, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;