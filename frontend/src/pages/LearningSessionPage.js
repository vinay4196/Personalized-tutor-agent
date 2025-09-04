// frontend/src/pages/LearningSessionPage.js

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { privateApi } from '../api/privateApi';
import { useNavigate } from 'react-router-dom';
import AceEditor from 'react-ace';
import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-monokai";

function LearningSessionPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [topic, setTopic] = useState('');
    const [explanation, setExplanation] = useState({ explanation_text: '', code_snippet: '' });
    const [numQuestions, setNumQuestions] = useState(3);
    const [difficulty, setDifficulty] = useState('easy');
    const [quizQuestions, setQuizQuestions] = useState([]);
    const [userAnswers, setUserAnswers] = useState({});
    const [quizResults, setQuizResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGetExplanation = async () => {
        setLoading(true);
        setError('');
        setQuizQuestions([]);
        setQuizResults(null);
        try {
            const response = await privateApi.post('/tutor/explain', { topic });
            setExplanation(response.data);
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to get explanation.');
        } finally {
            setLoading(false);
        }
    };

    const handleGetQuiz = async () => {
        setLoading(true);
        setError('');
        setExplanation({ explanation_text: '', code_snippet: '' });
        setQuizResults(null);
        try {
            const response = await privateApi.post('/tutor/quiz', {
                topic,
                difficulty,
                num_questions: numQuestions
            });
            setQuizQuestions(response.data.questions);
            setUserAnswers({});
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to get quiz.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerChange = (questionIndex, selectedAnswer) => {
        setUserAnswers(prevAnswers => ({
            ...prevAnswers,
            [questionIndex]: selectedAnswer
        }));
    };

    const handleSubmitQuiz = async () => {
        if (Object.keys(userAnswers).length !== quizQuestions.length) {
            setError("Please answer all questions before submitting.");
            return;
        }

        setLoading(true);
        setError('');
        try {
            const answersArray = quizQuestions.map((q, index) => ({
                question_text: q.question_text,
                answer: userAnswers[index],
                correct_answer: q.correct_answer
            }));

            const response = await privateApi.post('/tutor/submit-quiz', {
                topic,
                difficulty: 'easy',
                questions: quizQuestions,
                user_answers: answersArray
            });
            
            const finalQuestions = quizQuestions.map((q, index) => {
                const feedbackItem = response.data.questions_with_feedback.find(f => f.question_text === q.question_text);
                const userSubmittedAnswer = userAnswers[index];
                const isCorrect = userSubmittedAnswer === feedbackItem.correct_answer;
                return {
                    ...q,
                    userSubmittedAnswer,
                    isCorrect,
                    feedback: feedbackItem.explanation
                };
            });

            setQuizResults({
                score: response.data.score,
                total_questions: response.data.total_questions,
                final_questions: finalQuestions
            });
            setQuizQuestions([]);
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to submit quiz.');
        } finally {
            setLoading(false);
        }
    };

    const getFeedbackStyle = (isCorrect) => ({
        color: isCorrect ? 'green' : 'red',
        fontWeight: 'bold',
        marginTop: '5px'
    });

    return (
        <div className="App">
            <div className="flex-between">
                <h2>Hello, {user?.username}!</h2>
                <button onClick={logout}>Logout</button>
            </div>
            
            <a href="/dashboard" style={{ marginBottom: '24px', display: 'inline-block' }}>Go to Dashboard</a>
            
            <div className="card">
                <h3>What do you want to learn today?</h3>
                <div className="flex-container">
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter a topic, e.g., Python for loops"
                        className="flex-grow-1"
                    />
                    <button onClick={handleGetExplanation} disabled={!topic || loading}>Get Explanation</button>
                </div>
                
                <div className="flex-container">
                    <label>
                        Questions:
                        <input
                            type="number"
                            value={numQuestions}
                            onChange={(e) => setNumQuestions(Number(e.target.value))}
                            min="1"
                            max="10"
                            style={{ width: '60px', marginLeft: '5px' }}
                        />
                    </label>
                    
                    <label>
                        Difficulty:
                        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={{ marginLeft: '5px' }}>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                    </label>
                    <button onClick={handleGetQuiz} disabled={!topic || loading}>Get Quiz</button>
                </div>
            </div>

            {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {explanation.explanation_text && (
                <div className="card">
                    <p className="pre-wrap">{explanation.explanation_text}</p>
                    {explanation.code_snippet && (
                        <div style={{ marginTop: '24px' }}>
                            <AceEditor
                                mode="python"
                                theme="monokai"
                                value={explanation.code_snippet}
                                name="code_editor"
                                editorProps={{ $blockScrolling: true }}
                                setOptions={{
                                    readOnly: true,
                                }}
                                style={{ width: '100%', borderRadius: '8px', overflow: 'hidden' }}
                            />
                        </div>
                    )}
                </div>
            )}

            {quizQuestions.length > 0 && (
                <div className="card">
                    <h4>Quiz on {topic}</h4>
                    {quizQuestions.map((q, index) => (
                        <div key={index} style={{ marginBottom: '16px' }}>
                            <p><strong>{index + 1}. {q.question_text}</strong></p>
                            <ul>
                                {q.options.map((option, idx) => (
                                    <li key={idx} style={{ listStyleType: 'none' }}>
                                        <label>
                                            <input
                                                type="radio"
                                                name={`question-${index}`}
                                                value={option}
                                                checked={userAnswers[index] === option}
                                                onChange={() => handleAnswerChange(index, option)}
                                            />
                                            {' '}{option}
                                        </label>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <button onClick={handleSubmitQuiz} disabled={loading}>Submit Quiz</button>
                </div>
            )}

            {quizResults && (
                <div className="card">
                    <h3>Quiz Results</h3>
                    <p>You scored {quizResults.score} out of {quizResults.total_questions}.</p>
                    
                    {quizResults.final_questions.map((q, index) => (
                        <div key={index} style={{ marginTop: '24px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
                            <p><strong>Question {index + 1}:</strong> {q.question_text}</p>
                            <p>Your Answer: <strong style={getFeedbackStyle(q.isCorrect)}>{q.userSubmittedAnswer}</strong></p>
                            <p>Correct Answer: <strong style={{ color: 'green' }}>{q.correct_answer}</strong></p>
                            <p><strong>Explanation:</strong> {q.feedback}</p>
                        </div>
                    ))}
                </div>
            )}
            
        </div>
    );
}

export default LearningSessionPage;