import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// Ensure axios sends cookies with every request
axios.defaults.withCredentials = true;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    const clearAuthData = useCallback(() => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
    }, []);

    // Axios Interceptor for handling 401 and silent token refresh
    useEffect(() => {
        const interceptor = axios.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;
                if (!originalRequest) return Promise.reject(error);

                const url = originalRequest.url || '';
                const isAuthUrl = 
                    url.includes('/api/auth/refresh-token') ||
                    url.includes('/api/auth/profile') ||
                    url.includes('/api/auth/logout') ||
                    url.includes('/api/auth/login') ||
                    url.includes('/api/auth/register') ||
                    url.includes('/api/auth/forgot-password') ||
                    url.includes('/api/auth/reset-password');

                if (
                    error.response?.status === 401 && 
                    !originalRequest._retry && 
                    !isAuthUrl
                ) {
                    originalRequest._retry = true;
                    try {
                        const res = await axios.get('/api/auth/refresh-token', { timeout: 4000 });
                        if (res.data?.success) {
                            const newToken = res.data.token;
                            setToken(newToken);
                            localStorage.setItem('token', newToken);
                            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
                            originalRequest.headers = originalRequest.headers || {};
                            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                            return axios(originalRequest);
                        }
                    } catch (err) {
                        clearAuthData();
                        return Promise.reject(err);
                    }
                }
                return Promise.reject(error);
            }
        );
        return () => axios.interceptors.response.eject(interceptor);
    }, [clearAuthData]);

    // Initial Authentication Verification (runs ONCE on mount)
    useEffect(() => {
        let isMounted = true;

        const initializeAuth = async () => {
            const storedToken = localStorage.getItem('token');

            if (storedToken) {
                axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
                try {
                    const res = await axios.get('/api/auth/profile', { timeout: 4000 });
                    if (isMounted && res.data?.success && res.data?.token) {
                        setUser(res.data.user);
                        setToken(storedToken);
                        return;
                    }
                } catch (profileErr) {
                    // Stored session invalid, attempt silent refresh
                    try {
                        const refreshRes = await axios.get('/api/auth/refresh-token', { timeout: 3500 });
                        if (isMounted && refreshRes.data?.success) {
                            const newToken = refreshRes.data.token;
                            setToken(newToken);
                            localStorage.setItem('token', newToken);
                            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
                            setUser(refreshRes.data.user);
                            return;
                        }
                    } catch {
                        // Refresh token also invalid or unavailable
                    }
                }
                if (isMounted) {
                    clearAuthData();
                }
            } else {
                // No stored token: check if an httpOnly refresh cookie exists
                try {
                    const res = await axios.get('/api/auth/refresh-token', { timeout: 3000 });
                    if (isMounted && res.data?.success && res.data?.token) {
                        const newToken = res.data.token;
                        setToken(newToken);
                        localStorage.setItem('token', newToken);
                        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
                        setUser(res.data.user);
                        return;
                    }
                } catch {
                    // Unauthenticated visitor
                }
                if (isMounted) {
                    clearAuthData();
                }
            }
        };

        // Safety timeout to ensure loading never hangs
        const safetyTimer = setTimeout(() => {
            if (isMounted) {
                setLoading(false);
            }
        }, 3500);

        initializeAuth().finally(() => {
            clearTimeout(safetyTimer);
            if (isMounted) {
                setLoading(false);
            }
        });

        return () => {
            isMounted = false;
            clearTimeout(safetyTimer);
        };
    }, [clearAuthData]);

    // Login with Email & Password
    const login = async (email, password, rememberMe = false) => {
        const res = await axios.post('/api/auth/login', { 
            email, 
            password, 
            rememberMe 
        }, { timeout: 10000 });

        if (res.data?.success && res.data?.token) {
            const newToken = res.data.token;
            setToken(newToken);
            localStorage.setItem('token', newToken);
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            setUser(res.data.user);
            return res.data;
        }
        return res.data;
    };

    // Signup with Full Name, Email, Password (and optional Confirm Password)
    const signup = async (fullName, email, password, confirmPassword) => {
        const payload = { fullName, email, password };
        if (confirmPassword) {
            payload.confirmPassword = confirmPassword;
        }
        const res = await axios.post('/api/auth/register', payload, { timeout: 10000 });

        if (res.data?.success && res.data?.token) {
            const newToken = res.data.token;
            setToken(newToken);
            localStorage.setItem('token', newToken);
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            setUser(res.data.user);
            return res.data;
        }
        return res.data;
    };

    // Logout
    const logout = async () => {
        clearAuthData();
        try {
            await axios.post('/api/auth/logout', {}, { timeout: 2500 });
        } catch (error) {
            console.warn('[Auth] Server logout notification completed locally');
        }
    };

    // Password Reset functions
    const forgotPassword = async (email) => {
        const res = await axios.post('/api/auth/forgot-password', { email }, { timeout: 10000 });
        return res.data;
    };

    const verifyResetToken = async (resetToken) => {
        const res = await axios.get(`/api/auth/verify-reset-token/${resetToken}`, { timeout: 8000 });
        return res.data;
    };

    const resetPassword = async (resetToken, newPassword, confirmPassword) => {
        const res = await axios.post('/api/auth/reset-password', { 
            token: resetToken, 
            password: newPassword,
            confirmPassword: confirmPassword || newPassword 
        }, { timeout: 10000 });
        return res.data;
    };

    const refreshSession = async () => {
        try {
            const res = await axios.get('/api/auth/refresh-token', { timeout: 4000 });
            if (res.data?.success) {
                const newToken = res.data.token;
                setToken(newToken);
                localStorage.setItem('token', newToken);
                axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
                setUser(res.data.user);
                return res.data;
            }
        } catch (error) {
            clearAuthData();
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            token, 
            loading, 
            login,
            signup,
            logout, 
            refreshSession,
            forgotPassword,
            verifyResetToken,
            resetPassword
        }}>
            {children}
        </AuthContext.Provider>
    );
};
