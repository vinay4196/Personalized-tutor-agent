# backend/routes/tutor.py

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, current_user
from services.llm_service import generate_explanation, generate_quiz_questions, generate_detailed_feedback, generate_structured_explanation # New import
from models.quiz import Quiz
from bson.objectid import ObjectId
from flask_cors import cross_origin
import json

tutor_bp = Blueprint('tutor', __name__, url_prefix='/api/tutor')

@tutor_bp.route('/explain', methods=['POST'])
@jwt_required()
@cross_origin()
def explain_concept():
    user = current_user
    data = request.json
    topic = data.get('topic')
    
    if not topic:
        return jsonify({"msg": "Missing topic"}), 400
    
    learning_profile = user.learning_profile
    
    # Call the new structured explanation function
    structured_explanation = generate_structured_explanation(
        topic,
        learning_profile.get('preferred_style', 'default'),
        learning_profile.get('prior_knowledge', 'none')
    )
    
    return jsonify(structured_explanation)

@tutor_bp.route('/quiz', methods=['POST'])
@jwt_required()
@cross_origin()
def generate_quiz():
    user = current_user
    data = request.json
    topic = data.get('topic')
    difficulty = data.get('difficulty', 'medium')
    num_questions = data.get('num_questions', 3)
    
    if not topic:
        return jsonify({"msg": "Missing topic"}), 400
        
    questions = generate_quiz_questions(topic, difficulty, num_questions)
    
    if not questions:
        return jsonify({"msg": "Failed to generate quiz questions"}), 500
        
    return jsonify({"questions": questions})

@tutor_bp.route('/submit-quiz', methods=['POST'])
@jwt_required()
@cross_origin()
def submit_quiz():
    user = current_user
    data = request.json
    questions = data.get('questions')
    user_answers_from_fe = data.get('user_answers')
    topic = data.get('topic')
    difficulty = data.get('difficulty')

    if not all([questions, user_answers_from_fe, topic, difficulty]):
        return jsonify({"msg": "Missing data for quiz submission."}), 400

    score = 0
    for q, a_obj in zip(questions, user_answers_from_fe):
        user_answer = a_obj.get('answer') if isinstance(a_obj, dict) else a_obj
        if q['correct_answer'] == user_answer:
            score += 1
    
    # Use the new detailed feedback function
    detailed_feedback = generate_detailed_feedback(topic, questions, user_answers_from_fe)

    new_quiz = Quiz(
        user_id=ObjectId(user._id),
        topic=topic,
        difficulty=difficulty,
        questions=questions
    )
    new_quiz.user_answers = user_answers_from_fe
    new_quiz.score = score
    new_quiz.feedback = json.dumps(detailed_feedback)
    
    current_app.db.quizzes.insert_one(new_quiz.to_dict())

    return jsonify({
        "score": score,
        "total_questions": len(questions),
        "questions_with_feedback": detailed_feedback
    })