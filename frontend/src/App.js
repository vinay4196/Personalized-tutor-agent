// frontend/src/App.js

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import LearningSessionPage from './pages/LearningSessionPage';
import LearningPathPage from './pages/LearningPathPage'; // New import

const PrivateRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <div>Loading authentication...</div>;
    }

    return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <div className="App">
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* Protected Routes */}
                <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
                <Route path="/learn" element={<PrivateRoute><LearningSessionPage /></PrivateRoute>} />
                <Route path="/recommendations" element={<PrivateRoute><LearningPathPage /></PrivateRoute>} />
                
                {/* Redirect from root to recommendations */}
                <Route path="/" element={<Navigate to="/recommendations" />} />
            </Routes>
        </div>
    );
}

export default App;