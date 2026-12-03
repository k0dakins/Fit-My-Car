from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

import os
import requests

load_dotenv()

app = Flask(__name__)
CORS(app)

SERPAPI_KEY = os.getenv("SERPAPI_KEY")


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
    "gl": "us",
    "device": "desktop",
    "location": "Los Angeles, California, United States",
    "no_cache": "true"
    }

    response = requests.get(
        "https://serpapi.com/search.json",
        params=params
    )

    data = response.json()

    shopping_results = data.get("shopping_results", [])

    results = []

    selected_make = make.lower()
    selected_model = model.lower()

    known_makes = [
        "acura",
        "audi",
        "bmw",
        "buick",
        "cadillac",
        "chevrolet",
        "chevy",
        "chrysler",
        "dodge",
        "ford",
        "gmc",
        "honda",
        "hyundai",
        "infiniti",
        "jeep",
        "kia",
        "lexus",
        "mazda",
        "mercedes",
        "mitsubishi",
        "nissan",
        "pontiac",
        "porsche",
        "subaru",
        "tesla",
        "toyota",
        "volkswagen",
        "volvo"
    ]

    for item in shopping_results:
        title = item.get("title", "").lower()

        make_match = selected_make in title
        model_match = selected_model in title

        wrong_make = False

        for other_make in known_makes:
            if (
                other_make != selected_make
                and other_make in title
            ):
                wrong_make = True
                break

        if not wrong_make and (make_match or model_match):
            results.append({
                "title": item.get("title"),
                "price": item.get("price"),
                "seller": item.get("source"),
                "link": item.get("product_link"),
                "thumbnail": item.get("thumbnail")
            })

        if len(results) == 10:
            break

    if len(results) == 0:
        return jsonify({
            "error":
                f"No matching {part} found for your "
                f"{year} {make} {model}."
        }), 404

    return jsonify(results)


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


if __name__ == "__main__":
    app.run(debug=True)