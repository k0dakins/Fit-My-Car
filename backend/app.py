from typing import Any

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy 
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

import os
import requests
import re

load_dotenv()

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///app.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

CORS(app,
     supports_credentials=True,
     origins=[
         "http://localhost:8000",
         "http://127.0.0.1:8000",
         r"https://*--fit-my-car-project.netlify.app"
         "https://fit-my-car-project.netlify.app",  # ← fill in after Netlify deploy
     ])

db = SQLAlchemy(app)
login_manager = LoginManager(app)

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(150), unique=True, nullable=False)
    username = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(500), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

class SearchHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    mode = db.Column(db.String(20), nullable=False)     # "vehicle", "part", "vin"
    query = db.Column(db.String(255))
    year = db.Column(db.String(10))
    make = db.Column(db.String(50))
    model = db.Column(db.String(80))
    part_number = db.Column(db.String(100))
    vin = db.Column(db.String(17))
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

class Wishlist(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())


class WishlistItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    wishlist_id = db.Column(db.Integer, db.ForeignKey("wishlist.id"), nullable=False)
    title = db.Column(db.String(500))
    price = db.Column(db.String(50))
    seller = db.Column(db.String(150))
    link = db.Column(db.String(1000))
    thumbnail = db.Column(db.String(1000))
    added_at = db.Column(db.DateTime, default=db.func.current_timestamp())

class PriceSnapshot(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    search_term = db.Column(db.String(255), nullable=False, index=True)
    title = db.Column(db.String(500))
    seller = db.Column(db.String(150))
    price = db.Column(db.Float)
    captured_at = db.Column(db.DateTime, default=db.func.current_timestamp())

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
    mode = request.args.get("mode", "vehicle")
    part = request.args.get("part", "").strip()

    year = make = model = ""

    if mode == "vehicle":
        year = request.args.get("year", "").strip()
        make = request.args.get("make", "").strip()
        model = request.args.get("model", "").strip()

        if not part:
            return jsonify({"error": "Please enter a part to search for."}), 400
        if not (year and make and model):
            return jsonify({"error": "Please select year, make, and model."}), 400

        search_term = f'"{year} {make} {model}" {part} auto part'

    elif mode == "part":
        part_number = request.args.get("part_number", "").strip()
        if not part_number:
            return jsonify({"error": "Please enter a part number."}), 400
        search_term = f'"{part_number}" auto part'

    elif mode == "vin":
        vin = request.args.get("vin", "").strip().upper()
        if len(vin) != 17:
            return jsonify({"error": "VIN must be exactly 17 characters."}), 400
        if not part:
            return jsonify({"error": "Please enter a part to search for."}), 400

        try:
            vin_response = requests.get(
                f"https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/{vin}?format=json",
                timeout=10,
            ).json()
            row = vin_response.get("Results", [{}])[0]
            year = row.get("ModelYear", "")
            make = row.get("Make", "")
            model = row.get("Model", "")
        except Exception as e:
            return jsonify({"error": f"Could not decode VIN: {str(e)}"}), 502

        if not (year and make and model):
            return jsonify({"error": "Could not decode that VIN. Please check it."}), 400

        search_term = f'"{year} {make} {model}" {part} auto part'

    else:
        return jsonify({"error": "Invalid search mode."}), 400

    # ---- Call SerpApi ----
    params = {
        "engine": "google_shopping",
        "q": search_term,
        "api_key": SERPAPI_KEY,
        "hl": "en",
        "gl": "us",
    }

    try:
        response = requests.get("https://serpapi.com/search.json", params=params, timeout=15)
        response.raise_for_status()
        data = response.json()
    except requests.RequestException as e:
        return jsonify({"error": f"Search service unavailable: {str(e)}"}), 502

    shopping_results = data.get("shopping_results", [])

    if not shopping_results:
        return jsonify({"error": "No products found."}), 404

    def compatibility_check(title, year, make, model):
        """Return 'likely', 'maybe', or 'unknown' based on whether the
        product title mentions the user's vehicle."""
        if not title:
            return "unknown"
        t = title.lower()
        year_ok  = bool(year)  and year.lower() in t
        make_ok  = bool(make)  and make.lower() in t
        model_ok = bool(model) and model.lower() in t

        if year_ok and make_ok and model_ok:
            return "likely"
        if make_ok:
            return "maybe"
        return "unknown"

    def extract_condition(item):
        cond = item.get("condition")
        if cond:
            c = str(cond).lower()
            if "new" in c: return "New"
            if "used" in c: return "Used"
            if "refurb" in c or "reman" in c: return "Refurbished"

        exts = item.get("extensions") or []
        for ext in exts:
            e = str(ext).lower()
            if "brand new" in e or e.strip() == "new": return "New"
            if "used" in e: return "Used"
            if "refurb" in e or "reman" in e: return "Refurbished"

        snip = (item.get("snippet") or "").lower()
        if "brand new" in snip or " new " in snip: return "New"
        if " used " in snip: return "Used"
        if "refurb" in snip or "reman" in snip: return "Refurbished"

        title = (item.get("title") or "").lower()
        if "used" in title or "pre-owned" in title: return "Used"
        if "refurb" in title or "reman" in title: return "Refurbished"

        return "Unknown"

    def parse_price(price_str):
        if not price_str:
            return None
        cleaned = re.sub(r"[^\d.]", "", str(price_str))
        try:
            return float(cleaned)
        except ValueError:
            return None

    results = []
    for item in shopping_results[:10]:
        title = item.get("title")
        product_link = item.get("product_link") or ""
        direct_link = product_link

        # The new API uses a "token" instead of a product_id
        page_token = item.get("immersive_product_page_token")
        if page_token:
            try:
                product_params = {
                    "engine": "google_immersive_product",
                    "page_token": page_token,
                    "api_key": SERPAPI_KEY,
                    "hl": "en",
                    "gl": "us",
                }
                prod_res = requests.get(
                    "https://serpapi.com/search.json",
                    params=product_params,
                    timeout=30,
                )
                prod_data = prod_res.json()
                stores = (prod_data.get("product_results") or {}).get("stores") or []
                if stores:
                    direct_link = stores[0].get("link") or product_link
            except Exception as e:
                print(f"Direct link lookup failed for token {page_token}: {e}")

        results.append({
            "title": title,
            "price": item.get("price"),
            "seller": item.get("source"),
            "link": direct_link,
            "thumbnail": item.get("thumbnail"),
            "compatibility": compatibility_check(title, year, make, model),
            "condition": extract_condition(item),
        })

    # ---- Compute price stats from current results ----
    prices = [parse_price(r["price"]) for r in results]
    prices = [p for p in prices if p is not None]  # drop None/NaN
    if prices:
        price_stats = {
            "lowest": round(min(prices), 2),
            "highest": round(max(prices), 2),
            "average": round(sum(prices) / len(prices), 2),
            "count": len(prices),
        }
    else:
        price_stats = None

        # ---- Save to history (if logged in and user didn't opt out) ----
    if current_user.is_authenticated:
        save_flag = request.args.get("save_history", "1")
        if save_flag != "0":
            history_row = SearchHistory(
                user_id=current_user.id,
                mode=mode,
                query=part or "",
                year=year or "",
                make=make or "",
                model=model or "",
                part_number=request.args.get("part_number", "") if mode == "part" else "",
                vin=request.args.get("vin", "") if mode == "vin" else "",
            )
            db.session.add(history_row)
            db.session.commit()

        # ---- Save price snapshots (always, for future price-history charts) ----
    try:
        for r in results:
            p = parse_price(r["price"])
            if p is not None:
                db.session.add(PriceSnapshot(
                    search_term=search_term,
                    title=r["title"],
                    seller=r["seller"],
                    price=p,
                ))
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Price snapshot save failed: {e}")

    return jsonify({
        "mode": mode,
        "search_term": search_term,
        "vehicle": {"year": year, "make": make, "model": model} if year else None,
        "price_stats": price_stats,
        "results": results,
    })

@app.route("/makes")
def get_makes():
    makes = [
        "Acura",
        "Alfa Romeo",
        "Audi",
        "BMW",
        "Buick",
        "Cadillac",
        "Chevrolet",
        "Chrysler",
        "Dodge",
        "Fiat",
        "Ford",
        "Genesis",
        "GMC",
        "Honda",
        "Hummer",
        "Hyundai",
        "Infiniti",
        "Jaguar",
        "Jeep",
        "Kia",
        "Land Rover",
        "Lexus",
        "Lincoln",
        "Mazda",
        "Mercedes-Benz",
        "Mercury",
        "Mini",
        "Mitsubishi",
        "Nissan",
        "Oldsmobile",
        "Plymouth",
        "Pontiac",
        "Porsche",
        "Ram",
        "Saab",
        "Saturn",
        "Scion",
        "Smart",
        "Subaru",
        "Tesla",
        "Toyota",
        "Volkswagen",
        "Volvo"
    ]

    return jsonify(makes)

@app.route("/models")
def get_models():
    year = request.args.get("year", "")
    make = request.args.get("make", "")

    if year == "" or make == "":
        return jsonify([])

    url = (
        "https://vpic.nhtsa.dot.gov/api/vehicles/"
        f"GetModelsForMakeYear/make/{make}/"
        f"modelyear/{year}?format=json"
    )

    response = requests.get(url)
    data = response.json()

    models = []

    for item in data.get("Results", []):
        model_name = item.get("Model_Name")

        if model_name and model_name not in models:
            models.append(model_name)

    models.sort()

    return jsonify(models)

@app.route("/history", methods=["GET"])
@login_required
def get_history():
    rows = (
        db.session.query(SearchHistory)
        .filter(SearchHistory.user_id == current_user.id)
        .order_by(SearchHistory.created_at.desc())
        .limit(100)
        .all()
    )
    return jsonify([{
        "id": r.id,
        "mode": r.mode,
        "query": r.query,
        "year": r.year,
        "make": r.make,
        "model": r.model,
        "part_number": r.part_number,
        "vin": r.vin,
        "created_at": r.created_at.isoformat() if r.created_at else None,
    } for r in rows])


@app.route("/history", methods=["DELETE"])
@login_required
def clear_history():
    (
        db.session.query(SearchHistory)
        .filter(SearchHistory.user_id == current_user.id)
        .delete()
    )
    db.session.commit()
    return jsonify({"ok": True})


@app.route("/history/<int:hid>", methods=["DELETE"])
@login_required
def delete_history_item(hid):
    row = (
        db.session.query(SearchHistory)
        .filter(SearchHistory.id == hid, SearchHistory.user_id == current_user.id)
        .first()
    )
    if not row:
        return jsonify({"error": "not found"}), 404
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True})

# ============================================================
#  WISHLISTS
# ============================================================

@app.route("/wishlists", methods=["GET"])
@login_required
def list_wishlists():
    wishlists = (
        db.session.query(Wishlist)
        .filter(Wishlist.user_id == current_user.id)
        .order_by(Wishlist.created_at.desc())
        .all()
    )
    return jsonify([
        {
            "id": w.id,
            "name": w.name,
            "created_at": w.created_at.isoformat() if w.created_at else None,
            "item_count": db.session.query(WishlistItem)
                .filter(WishlistItem.wishlist_id == w.id).count(),
        }
        for w in wishlists
    ])


@app.route("/wishlists", methods=["POST"])
@login_required
def create_wishlist():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Wishlist name is required."}), 400

    wishlist = Wishlist(user_id=current_user.id, name=name)
    db.session.add(wishlist)
    db.session.commit()
    return jsonify({
        "id": wishlist.id,
        "name": wishlist.name,
        "created_at": wishlist.created_at.isoformat() if wishlist.created_at else None,
        "item_count": 0,
    }), 201


@app.route("/wishlists/<int:wid>", methods=["PUT"])
@login_required
def rename_wishlist(wid):
    wishlist = (
        db.session.query(Wishlist)
        .filter(Wishlist.id == wid, Wishlist.user_id == current_user.id)
        .first()
    )
    if not wishlist:
        return jsonify({"error": "not found"}), 404

    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Wishlist name is required."}), 400

    wishlist.name = name
    db.session.commit()
    return jsonify({"id": wishlist.id, "name": wishlist.name})


@app.route("/wishlists/<int:wid>", methods=["DELETE"])
@login_required
def delete_wishlist(wid):
    wishlist = (
        db.session.query(Wishlist)
        .filter(Wishlist.id == wid, Wishlist.user_id == current_user.id)
        .first()
    )
    if not wishlist:
        return jsonify({"error": "not found"}), 404

    db.session.query(WishlistItem).filter(WishlistItem.wishlist_id == wid).delete()
    db.session.delete(wishlist)
    db.session.commit()
    return jsonify({"ok": True})


@app.route("/wishlists/<int:wid>", methods=["GET"])
@login_required
def get_wishlist(wid):
    wishlist = (
        db.session.query(Wishlist)
        .filter(Wishlist.id == wid, Wishlist.user_id == current_user.id)
        .first()
    )
    if not wishlist:
        return jsonify({"error": "not found"}), 404

    items = (
        db.session.query(WishlistItem)
        .filter(WishlistItem.wishlist_id == wid)
        .order_by(WishlistItem.added_at.desc())
        .all()
    )
    return jsonify({
        "id": wishlist.id,
        "name": wishlist.name,
        "created_at": wishlist.created_at.isoformat() if wishlist.created_at else None,
        "items": [
            {
                "id": i.id,
                "title": i.title,
                "price": i.price,
                "seller": i.seller,
                "link": i.link,
                "thumbnail": i.thumbnail,
                "added_at": i.added_at.isoformat() if i.added_at else None,
            }
            for i in items
        ],
    })


@app.route("/wishlists/<int:wid>/items", methods=["POST"])
@login_required
def add_wishlist_item(wid):
    wishlist = (
        db.session.query(Wishlist)
        .filter(Wishlist.id == wid, Wishlist.user_id == current_user.id)
        .first()
    )
    if not wishlist:
        return jsonify({"error": "not found"}), 404

    data = request.get_json() or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "title is required"}), 400

    item = WishlistItem(
        wishlist_id=wid,
        title=title,
        price=data.get("price"),
        seller=data.get("seller"),
        link=data.get("link"),
        thumbnail=data.get("thumbnail"),
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({"id": item.id}), 201


@app.route("/wishlists/<int:wid>/items/<int:iid>", methods=["DELETE"])
@login_required
def delete_wishlist_item(wid, iid):
    wishlist = (
        db.session.query(Wishlist)
        .filter(Wishlist.id == wid, Wishlist.user_id == current_user.id)
        .first()
    )
    if not wishlist:
        return jsonify({"error": "not found"}), 404

    item = (
        db.session.query(WishlistItem)
        .filter(WishlistItem.id == iid, WishlistItem.wishlist_id == wid)
        .first()
    )
    if not item:
        return jsonify({"error": "item not found"}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({"ok": True})

if __name__ == "__main__":
    app.run(debug=True)