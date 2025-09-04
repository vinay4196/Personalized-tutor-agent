# backend/routes/learning_path.py

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, current_user
from services.learning_path_service import get_next_topic_recommendation

learning_path_bp = Blueprint('learning_path', __name__, url_prefix='/api/learning_path')

@learning_path_bp.route('/recommendation', methods=['GET'])
@jwt_required()
def get_recommendation():
    user = current_user
    recommendation = get_next_topic_recommendation(str(user._id))
    return jsonify({"recommendation": recommendation})