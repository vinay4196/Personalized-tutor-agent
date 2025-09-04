from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, current_user
from services.user_service import create_user, get_user_by_email, get_user_by_id

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

# NOTE: The jwt_loader callback has been moved to app.py
# to break the circular import dependency.

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not all([username, email, password]):
        return jsonify({"msg": "Missing username, email, or password"}), 400

    user_id, error = create_user(username, email, password)
    if error:
        return jsonify({"msg": error}), 409
    
    access_token = create_access_token(identity=user_id)
    return jsonify(access_token=access_token, userId=user_id, msg="User registered successfully"), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not all([email, password]):
        return jsonify({"msg": "Missing email or password"}), 400

    user = get_user_by_email(email)
    if user and user.check_password(password):
        access_token = create_access_token(identity=str(user._id))
        return jsonify(access_token=access_token, userId=str(user._id), username=user.username), 200
    else:
        return jsonify({"msg": "Bad email or password"}), 401

@auth_bp.route('/protected', methods=['GET'])
@jwt_required()
def protected():
    user = current_user
    return jsonify(logged_in_as=user.username, learning_profile=user.learning_profile), 200