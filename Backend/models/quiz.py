# backend/models/quiz.py

from datetime import datetime
from bson.objectid import ObjectId

class Quiz:
    def __init__(self, user_id, topic, difficulty, questions, created_at=None):
        self.user_id = user_id # user_id is now an ObjectId passed directly
        self.topic = topic
        self.difficulty = difficulty
        self.questions = questions
        self.created_at = created_at or datetime.utcnow()
        self.user_answers = []
        self.score = 0
        self.feedback = ""

    def to_dict(self):
        # The user_id is NOT converted to a string here, so it is saved as an ObjectId
        return {
            "user_id": self.user_id,
            "topic": self.topic,
            "difficulty": self.difficulty,
            "questions": self.questions,
            "created_at": self.created_at,
            "user_answers": self.user_answers,
            "score": self.score,
            "feedback": self.feedback
        }