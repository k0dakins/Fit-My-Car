# Fit-My-Car

This program allows car enthusiasts to search for car parts from every known market and retailer and compile them in one place.

## Features

- **User accounts** — register, log in, log out (session-based auth)
- **Three search modes**
  - By vehicle (year, make, model)
  - By part number
  - By VIN (auto-decoded via NHTSA)
- **Live results** from SerpApi (Google Shopping) — titles, prices, sellers, purchase links

## Stack

- **Backend:** Flask (Python), SQLAlchemy, Flask-Login, SQLite
- **Frontend:** HTML, CSS, vanilla JavaScript
- **External APIs:** SerpApi (product search), NHTSA vPIC (VIN decode)

## Running locally

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install flask flask-cors flask-sqlalchemy flask-login python-dotenv requests
# create backend/.env with:
#   SERPAPI_KEY=your_key
#   SECRET_KEY=your_64_char_secret
python app.py