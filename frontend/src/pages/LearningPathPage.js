// frontend/src/pages/LearningPathPage.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { privateApi } from '../api/privateApi';
import { useNavigate } from 'react-router-dom';

function LearningPathPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [recommendation, setRecommendation] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchRecommendation = async () => {
            try {
                const response = await privateApi.get('/learning_path/recommendation');
                setRecommendation(response.data.recommendation);
            } catch (err) {
                setError(err.response?.data?.msg || 'Failed to fetch recommendation.');
            } finally {
                setLoading(false);
            }
        };
        fetchRecommendation();
    }, []);

    return (
        <div className="App">
            <div className="flex-between">
                <h2>Hello, {user?.username || 'Guest'}!</h2>
                <button onClick={logout}>Logout</button>
            </div>
            
            <a href="/dashboard" style={{ marginBottom: '24px', display: 'inline-block' }}>Go to Dashboard</a>

            <div className="card">
                <h3>Your Personalized Learning Path</h3>
                
                {loading && <p>Generating a recommendation...</p>}
                {error && <p style={{ color: 'red' }}>{error}</p>}
                
                {!loading && !error && (
                    <div>
                        <p style={{ marginTop: '16px' }}>{recommendation}</p>
                        <button onClick={() => navigate('/learn')} style={{ marginTop: '24px' }}>Start Learning</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default LearningPathPage;