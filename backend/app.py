from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy 
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

import os
import requests

load_dotenv()

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///fitmycar.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

CORS(app, supports_credentials=True)

db = SQLAlchemy(app)
login_manager = LoginManager(app)

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(150), unique=True, nullable=False)
    username = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(150), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

with app.app_context():
    db.create_all()

SERPAPI_KEY = os.getenv("SERPAPI_KEY")
print("API key loaded:", bool(SERPAPI_KEY))

@app.route("/auth/register", methods=["POST"])
def register():
    data = request.get_json()
    email = (data.get("email") or "").strip().lower()
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not email or not username or not password:
        return jsonify({"error": "Email, username, and password are required."}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters long."}), 400

    existing = User.query.filter(
        (User.email == email) | (User.username == username)
    ).first()
    if existing:
        return jsonify({"error": "Email or Username already exists."}), 400

    user = User(
        email=email,
        username=username,
        password_hash=generate_password_hash(password)
    )
    db.session.add(user)
    db.session.commit()
    login_user(user)

    return jsonify({
        "id": user.id,
        "email": user.email,
        "username": user.username
    }), 201

@app.route("/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    login_user(user)
    return jsonify({
        "id": user.id,
        "email": user.email,
        "username": user.username
    }), 200

@app.route("/auth/me")
@login_required
def me():
    return jsonify({
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username
    })

@app.route("/auth/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out successfully."})

@app.route("/search")
def search():
    part = request.args.get("part", "")
    year = request.args.get("year", "")
    make = request.args.get("make", "")
    model = request.args.get("model", "")

    if part == "":
        return jsonify({
            "error": "Please enter a search term."
        }), 400

    if year == "" or make == "" or model == "":
        return jsonify({
            "error": "Please select a vehicle."
        }), 400

    search_term = f"{year} {make} {model} {part}"

    params = {
        "engine": "google_shopping",
        "q": search_term,
        "api_key": SERPAPI_KEY,
        "hl": "en",
        "gl": "us"
    }

    response = requests.get(
        "https://serpapi.com/search.json",
        params=params
    )

    data = response.json()

    shopping_results = data.get("shopping_results", [])

    results = []

    for item in shopping_results[:10]:
        results.append({
            "title": item.get("title"),
            "price": item.get("price"),
            "seller": item.get("source"),
            "link": item.get("product_link"),
            "thumbnail": item.get("thumbnail")
        })

    if len(results) == 0:
        return jsonify({
            "error": "No products found."
        }), 404

    return jsonify(results)


if __name__ == "__main__":
    app.run(debug=True)