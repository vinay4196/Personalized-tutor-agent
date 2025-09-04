// frontend/src/components/progress/ProgressChart.js

import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const ProgressChart = ({ progressData }) => {
    if (!progressData || Object.keys(progressData).length === 0) {
        return null;
    }

    const labels = Object.keys(progressData);
    const masteryScores = labels.map(topic => progressData[topic].mastery_score);

    const data = {
        labels,
        datasets: [
            {
                label: 'Mastery Score (%)',
                data: masteryScores,
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Your Progress by Topic',
            },
        },
        scales: {
            y: {
                min: 0,
                max: 100,
                title: {
                    display: true,
                    text: 'Mastery Score (%)',
                },
            },
            x: {
                title: {
                    display: true,
                    text: 'Topic',
                },
            },
        },
    };

    return (
        <div style={{ width: '100%', maxWidth: '700px', margin: '20px auto' }}>
            <Bar options={options} data={data} />
        </div>
    );
};

export default ProgressChart;