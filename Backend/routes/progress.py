# backend/routes/progress.py

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, current_user
from services.progress_service import get_user_progress

progress_bp = Blueprint('progress', __name__, url_prefix='/api/progress')

@progress_bp.route('/', methods=['GET'])
@jwt_required()
def get_progress():
    user = current_user
    progress_data = get_user_progress(str(user._id))
    return jsonify(progress_data)