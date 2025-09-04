import os
from datetime import timedelta

class Config:
    # Use python-dotenv to load environment variables from the .env file.
    # The default for Flask-JWT-Extended is 'header', which is what we need.
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'default_flask_secret_key'
    MONGO_URI = os.environ.get('MONGO_URI') or 'mongodb://localhost:27017/personalized_tutor_db'
    GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'default_jwt_secret_key'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)