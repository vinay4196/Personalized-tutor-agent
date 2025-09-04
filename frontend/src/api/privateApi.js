// frontend/src/api/privateApi.js

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

export const privateApi = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Request Interceptor: Attach the JWT to every outgoing request
privateApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Handle token expiration
privateApi.interceptors.response.use(
    (response) => response,
    (error) => {
        // If a request returns 401 Unauthorized, we can assume the token is invalid or expired
        if (error.response && error.response.status === 401) {
            console.error("Authentication failed or token expired. Logging out...");
            // You can trigger a logout here if you had a global state (which we will set up)
            // For now, let's just reject the promise.
        }
        return Promise.reject(error);
    }
);