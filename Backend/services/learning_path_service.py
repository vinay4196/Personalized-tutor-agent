# backend/services/learning_path_service.py

from services.progress_service import get_user_progress

def get_next_topic_recommendation(user_id):
    """
    Recommends a topic for the user to study next based on their progress.
    A simple logic: recommend the topic with the lowest mastery score.
    """
    progress = get_user_progress(user_id)
    
    if not progress:
        return "Start by exploring a new topic on the learning page."

    # Find the topic with the lowest mastery score
    lowest_score_topic = min(
        progress,
        key=lambda topic: progress[topic]['mastery_score']
    )
    
    return f"Based on your progress, we recommend you focus on '{lowest_score_topic}' to improve your mastery."