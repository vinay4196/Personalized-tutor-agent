# backend/services/progress_service.py

from flask import current_app
from bson.objectid import ObjectId

def get_user_progress(user_id):
    """
    Retrieves a summary of the user's learning progress.
    Returns a dictionary of topics with their mastery scores.
    """
    pipeline = [
        {"$match": {"user_id": ObjectId(user_id)}},
        {"$group": {
            "_id": "$topic",
            "total_quizzes": {"$sum": 1},
            "total_score": {"$sum": "$score"},
            "total_possible_score": {"$sum": {"$size": "$questions"}}
        }},
        {"$project": {
            "topic": "$_id",
            "mastery_score": {"$divide": ["$total_score", "$total_possible_score"]},
            "total_quizzes": "$total_quizzes"
        }}
    ]

    progress = list(current_app.db.quizzes.aggregate(pipeline))
    
    # Format the results into a more user-friendly dictionary
    progress_dict = {
        item['topic']: {
            'mastery_score': round(item['mastery_score'] * 100, 2),
            'total_quizzes': item['total_quizzes']
        }
        for item in progress
    }

    return progress_dict