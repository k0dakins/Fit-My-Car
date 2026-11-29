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