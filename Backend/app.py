# backend/app.py

import os
from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from flask_jwt_extended import JWTManager
import google.generativeai as genai

from config import Config
from routes.auth import auth_bp
from routes.tutor import tutor_bp
from routes.progress import progress_bp
from routes.learning_path import learning_path_bp # New import for the learning path blueprint
from models.quiz import Quiz

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)
    jwt = JWTManager(app)

    client = MongoClient(app.config['MONGO_URI'])
    db = client.get_database()
    app.db = db

    genai.configure(api_key=app.config['GEMINI_API_KEY'])
    
    @jwt.user_lookup_loader
    def user_lookup_callback(_jwt_header, jwt_data):
        user_id = jwt_data["sub"]
        from services.user_service import get_user_by_id
        return get_user_by_id(user_id)

    @jwt.unauthorized_loader
    def unauthorized_response(e):
        return jsonify({"msg": "Missing Authorization Header"}), 401

    @jwt.invalid_token_loader
    def invalid_token_response(e):
        return jsonify({"msg": "Signature verification failed"}), 401

    @jwt.expired_token_loader
    def expired_token_response(jwt_header, jwt_data):
        return jsonify({"msg": "Token has expired"}), 401

    @jwt.revoked_token_loader
    def revoked_token_response(jwt_header, jwt_data):
        return jsonify({"msg": "Token has been revoked"}), 401

    app.register_blueprint(auth_bp)
    app.register_blueprint(tutor_bp)
    app.register_blueprint(progress_bp)
    app.register_blueprint(learning_path_bp) # Register the new learning path blueprint
    
    @app.route('/')
    def index():
        return jsonify({"message": "Personalized Tutor Agent Backend is running!"})

    @app.route('/test', methods=['POST'])
    def test_post():
        return jsonify({"message": "POST request received successfully!"}), 200

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5001)