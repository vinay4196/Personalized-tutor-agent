from flask import current_app  
from models.user import User
from bson.objectid import ObjectId
from datetime import datetime

def create_user(username, email, password):
    # Use current_app.db to access the database
    if current_app.db.users.find_one({"email": email}):
        return None, "Email already registered."
    
    if current_app.db.users.find_one({"username": username}):
        return None, "Username already taken."

    new_user = User(username, email, password)
    result = current_app.db.users.insert_one({
        "username": new_user.username,
        "email": new_user.email,
        "password_hash": new_user.password_hash,
        "learning_profile": new_user.learning_profile,
        "created_at": new_user.created_at
    })
    return str(result.inserted_id), None

def get_user_by_email(email):
    user_doc = current_app.db.users.find_one({"email": email})
    if user_doc:
        return User.from_mongo_doc(user_doc)
    return None

def get_user_by_id(user_id):
    user_doc = current_app.db.users.find_one({"_id": ObjectId(user_id)})
    if user_doc:
        return User.from_mongo_doc(user_doc)
    return None
    
def update_user_learning_profile(user_id, profile_updates):
    current_app.db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"learning_profile": profile_updates}}
    )