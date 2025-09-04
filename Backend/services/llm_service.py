# backend/services/llm_service.py

import google.generativeai as genai
from flask import current_app
import json
import os

def get_gemini_model():
    """Retrieves the configured Gemini model with higher free-tier limits."""
    api_key = current_app.config.get('GEMINI_API_KEY')
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in the environment variables.")
    
    genai.configure(api_key=api_key)
    return genai.GenerativeModel('gemini-1.5-flash-latest')

def generate_explanation(topic, learning_style, prior_knowledge):
    """Generates a personalized explanation of a topic."""
    
    model = get_gemini_model()
    
    prompt = (
        f"You are a personalized tutor. Explain the concept of '{topic}' to a student "
        f"with a {learning_style} learning style. Assume their prior knowledge is {prior_knowledge}. "
        "Use simple language and provide a clear, easy-to-understand analogy or example."
    )
    
    response = model.generate_content(prompt)
    return response.text

def generate_quiz_questions(topic, difficulty, num_questions):
    """Generates quiz questions on a given topic."""
    model = get_gemini_model()
    
    prompt = (
        f"Generate {num_questions} multiple-choice questions on the topic of '{topic}' "
        f"at a '{difficulty}' difficulty level. For each question, provide 4 options and the "
        "correct answer. Format the output as a JSON object with a single key 'questions' "
        "which is an array of question objects."
        "\n\nExample JSON format: "
        "{\"questions\": [{\"question_text\": \"...\", \"options\": [\"...\"], \"correct_answer\": \"...\"}]}"
    )

    response = model.generate_content(prompt)
    try:
        json_str = response.text.strip().lstrip('`').rstrip('`').lstrip('json').strip()
        quiz_data = json.loads(json_str)
        return quiz_data.get('questions', [])
    except (json.JSONDecodeError, AttributeError) as e:
        print(f"Error parsing Gemini response: {e}")
        print(f"Response text: {response.text}")
        return []

def generate_detailed_feedback(topic, quiz_questions, user_answers):
    """Generates a structured JSON object with per-question feedback."""
    model = get_gemini_model()
    
    Youtube_pairs = []
    for i, question in enumerate(quiz_questions):
        correct = question['correct_answer']
        user_answer_obj = user_answers[i]
        user_answer = user_answer_obj.get('answer') if isinstance(user_answer_obj, dict) else user_answer_obj
        Youtube_pairs.append({
            "question_text": question['question_text'],
            "user_answer": user_answer,
            "correct_answer": correct,
            "is_correct": user_answer == correct
        })
    
    prompt = (
        f"You are a personalized tutor. A student just took a quiz on '{topic}'. "
        "Here are their answers and the correct answers. For every question, provide "
        "a brief, encouraging explanation in a JSON format. If the answer is incorrect, "
        "explain the correct concept without giving the correct answer directly. "
        "If the answer is correct, give positive reinforcement. "
        "Also, include the correct answer for every question in the JSON output."
        "\n\nFormat the output as a JSON object with a single key 'feedback' which is an array of objects."
        f"\n\nQuiz Results: {json.dumps(Youtube_pairs, indent=2)}"
        "\n\nExample JSON format: "
        "{\"feedback\": [{\"question_text\": \"...\", \"correct_answer\": \"...\", \"explanation\": \"...\"}, ...]}"
    )
    
    response = model.generate_content(prompt)
    try:
        json_str = response.text.strip().lstrip('`').rstrip('`').lstrip('json').strip()
        feedback_data = json.loads(json_str)
        return feedback_data.get('feedback', [])
    except (json.JSONDecodeError, AttributeError) as e:
        print(f"Error parsing Gemini feedback response: {e}")
        print(f"Response text: {response.text}")
        return []

def generate_structured_explanation(topic, learning_style, prior_knowledge):
    """Generates a structured JSON object with text and a code snippet."""
    model = get_gemini_model()
    
    prompt = (
        f"You are a personalized tutor. Explain the concept of '{topic}' to a student "
        f"with a {learning_style} learning style. Assume their prior knowledge is {prior_knowledge}. "
        "Provide your explanation as a JSON object with two keys: 'explanation_text' for the main explanation "
        "and 'code_snippet' for a simple, working code example. The code snippet should be a single, "
        "clean block of Python code. Do not include markdown formatting for the code."
        "\n\nExample JSON format: "
        "{\"explanation_text\": \"...\", \"code_snippet\": \"print('Hello, World!')\"}"
    )
    
    response = model.generate_content(prompt)
    try:
        json_str = response.text.strip().lstrip('`').rstrip('`').lstrip('json').strip()
        structured_data = json.loads(json_str)
        return structured_data
    except (json.JSONDecodeError, AttributeError) as e:
        print(f"Error parsing Gemini structured explanation response: {e}")
        print(f"Response text: {response.text}")
        return {"explanation_text": "An error occurred while generating the structured explanation.", "code_snippet": ""}