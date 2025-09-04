// frontend/src/pages/DashboardPage.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { privateApi } from '../api/privateApi';
import ProgressChart from '../components/progress/ProgressChart';

function DashboardPage() {
    const { user, logout } = useAuth();
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const response = await privateApi.get('/progress/');
                setProgress(response.data);
            } catch (err) {
                setError(err.response?.data?.msg || 'Failed to fetch progress.');
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    const renderProgress = () => {
        if (!progress || Object.keys(progress).length === 0) {
            return (
                <div className="card">
                    <p>No quizzes completed yet. Start your learning journey on the <a href="/learn">learning page</a>!</p>
                </div>
            );
        }

        return (
            <div>
                <ProgressChart progressData={progress} />
                <h4 style={{ marginTop: '40px' }}>Details by Topic:</h4>
                <ul>
                    {Object.entries(progress).map(([topic, data]) => (
                        <li key={topic} className="card" style={{ padding: '16px', marginBottom: '16px' }}>
                            <strong>{topic}</strong>:
                            <p style={{ margin: '5px 0 0 15px' }}>Mastery Score: {data.mastery_score}%</p>
                            <p style={{ margin: '0 0 0 15px' }}>Quizzes Taken: {data.total_quizzes}</p>
                        </li>
                    ))}
                </ul>
            </div>
        );
    };

    return (
        <div className="App">
            <div className="flex-between">
                <h2>Welcome, {user?.username || 'Guest'}!</h2>
                <button onClick={logout}>Logout</button>
            </div>
            
            <div className="flex-between" style={{ marginTop: '24px' }}>
                <a href="/recommendations">Get a new recommendation</a>
                <a href="/learn">Start a new quiz</a>
            </div>

            <h3 style={{ marginTop: '24px' }}>Your Learning Progress</h3>
            {loading && <p>Loading progress...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            
            {renderProgress()}
        </div>
    );
}

export default DashboardPage;