import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_URL = process.env.REACT_APP_API_URL;

const authApi = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        const username = localStorage.getItem('username');
        const userId = localStorage.getItem('userId');
        if (token && username && userId) {
            setUser({ username, userId });
            setIsAuthenticated(true);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const response = await authApi.post('/auth/login', { email, password });
            localStorage.setItem('access_token', response.data.access_token);
            localStorage.setItem('username', response.data.username);
            localStorage.setItem('userId', response.data.userId);
            setUser({ username: response.data.username, userId: response.data.userId });
            setIsAuthenticated(true);
            return response.data;
        } catch (error) {
            console.error("Login failed:", error);
            logout();
            throw error.response.data.msg || "Login failed";
        }
    };

    const register = async (username, email, password) => {
        try {
            const response = await authApi.post('/auth/register', { username, email, password });
            localStorage.setItem('access_token', response.data.access_token);
            localStorage.setItem('username', username);
            localStorage.setItem('userId', response.data.userId);
            setUser({ username, userId: response.data.userId });
            setIsAuthenticated(true);
            return response.data;
        } catch (error) {
            console.error("Registration failed:", error);
            logout();
            throw error.response.data.msg || "Registration failed";
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('username');
        localStorage.removeItem('userId');
        setUser(null);
        setIsAuthenticated(false);
    };

    const value = {
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};