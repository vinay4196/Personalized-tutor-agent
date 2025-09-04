from werkzeug.security import generate_password_hash, check_password_hash
from bson.objectid import ObjectId
from datetime import datetime

class User:
    def __init__(self, username, email, password, learning_profile=None):
        self.username = username
        self.email = email
        self.password_hash = generate_password_hash(password)
        self.learning_profile = learning_profile if learning_profile is not None else {}
        self.created_at = datetime.utcnow()

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": str(self._id),
            "username": self.username,
            "email": self.email,
            "learning_profile": self.learning_profile,
            "created_at": self.created_at
        }
    
    @staticmethod
    def from_mongo_doc(doc):
        # Creates a User object from a MongoDB document
        user = User(doc['username'], doc['email'], 'dummy_password')
        user.password_hash = doc['password_hash']
        user.learning_profile = doc.get('learning_profile', {})
        user._id = doc['_id']
        return user