# Fit-My-Car

# Authors

Built by:
Leon Keshishyan
Isac Guzman
Jason Quemquem
Koda Camacho

> Search for car parts across the web, save what you find, and compare prices — all in one place.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Python](https://img.shields.io/badge/Python-3.11+-blue)
![Flask](https://img.shields.io/badge/Flask-3.x-lightgrey)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow)

**Live demo:** _Coming soon_

---

## About

**Fit-My-Car** is a web app that helps car owners and enthusiasts find the right parts for their vehicle. Instead of searching multiple websites, you can look up parts by **vehicle**, **part number**, or **VIN**, and the app pulls live listings from Google Shopping (via SerpApi) complete with prices, sellers, and direct purchase links.

Users can create an account, save searches to their history, and organize parts into named **wishlists** (e.g., "Modification Parts" or "Engine Work"). The app doesn't sell anything itself, instead it points you to where you can buy.

Built as a learning project to explore software development while making something genuinely useful.

---

## Features

### User accounts
- Register with email, username, and password
- Log in / log out with session-based authentication
- Passwords are hashed (never stored in plain text)
- Users only ever see their own data — history, wishlists, and items are scoped per account

### Three ways to search
1. **By vehicle** — pick year, make, and model
2. **By part number** — enter an OEM or aftermarket number
3. **By VIN** — 17-character VIN is decoded via the **NHTSA vPIC API** to determine your exact vehicle

### Rich result data
Each result shows:
- Product title, price, and seller
- Thumbnail image
- Direct purchase link (opens in a new tab)
- **Compatibility badge** (✅ Likely fits / ⚠️ Maybe fits / ❓ Unknown) — based on whether the title mentions the user's vehicle
- **Condition** (New / Used / Refurbished / Unknown — sourced from SerpApi fields and title)
- **Price range summary** at the top: lowest, highest, and average across current results

### Search history
- Every search is optionally saved and with a toggle to opt out
- View the last 100 searches with mode, query, vehicle, and timestamp
- Delete individual entries or clear everything
- Click any entry to re-run that search

### Wishlists
- Create unlimited named wishlists
- Rename or delete them at any time
- Add items directly from search results via a "<3 Save" button
- Remove individual items
- Everything is private to each user

### Nearby retailers
- One-click link to find auto parts stores near you via Google Maps

### Price snapshots (background)
- Every search quietly records product prices into a database table
- This data will power a future **price history chart** once enough has been collected

---

## Screenshots

> _Screenshots will be added here. See the `docs/` folder for image files._

### Login / Register
![Login page](docs/screenshot-login.png)

### Search by vehicle
![Search page](docs/screenshot-search.png)

### Search results with compatibility & price stats
![Results](docs/screenshot-results.png)

### Wishlists
![Wishlists](docs/screenshot-wishlists.png)

### Search history
![History](docs/screenshot-history.png)

---

## Tech stack

**Backend**
- **Python 3.11+** — main language for the server
- **Flask** — lightweight web framework
- **SQLAlchemy + Flask-SQLAlchemy** — ORM for the database
- **Flask-Login** — session-based user authentication
- **Werkzeug** — secure password hashing

**Database**
- **SQLite** — a single-file database, no server setup needed

**Frontend**
- **Vanilla HTML, CSS, and JavaScript** — no framework, no build step

**External APIs**
- **SerpApi (Google Shopping)** — pulls live product listings, prices, and purchase links
- **NHTSA vPIC API** — decodes VINs into year, make, and model (free, no key required)

---

## Architecture

```
┌──────────────────────┐         ┌──────────────────────┐
│  Frontend (browser)  │  HTTP   │  Backend (Flask)     │
│  HTML/CSS/JS         │ ──────► │  /auth/*  /search    │
│  port 8000           │         │  /history /wishlists │
└──────────────────────┘         │  port 5000           │
                                 └────────┬─────────────┘
                                          │
                            ┌─────────────┼──────────────┐
                            ▼             ▼              ▼
                       ┌─────────┐   ┌──────────┐   ┌─────────┐
                       │ SQLite  │   │ SerpApi  │   │  NHTSA  │
                       │ (local) │   │ (shopping│   │  (VIN)  │
                       └─────────┘   └──────────┘   └─────────┘
```

- **Frontend** serves static files; it calls the backend using `fetch()`.
- **Backend** handles all logic and talks to the two external APIs.
- **Database** stores users, search history, wishlists, and price snapshots.


The app has three main pieces that talk to each other:

**1. The frontend (what you see in the browser)**
Static HTML, CSS, and JavaScript files served on **port 8000**. When you search, log in, or open a wishlist, the frontend sends a request to the backend using `fetch()`.

**2. The backend (the brain)**
A Flask app running on **port 5000**. It handles all the logic:
- Creating accounts and managing logins
- Validating searches
- Saving data to the database
- Fetching live product data from SerpApi
- Decoding VINs through NHTSA

**3. The database and external services**
- **SQLite** stores users, search history, wishlists, and price snapshots in one local file.
- **SerpApi** provides the live shopping data (prices, sellers, product links).
- **NHTSA** decodes VINs into a year, make, and model.

**How a search flows through the app:**

1. You pick a vehicle (or enter a VIN) and type a part on the frontend.
2. The frontend sends a request to the backend.
3. The backend (for VIN searches) first calls NHTSA to decode the VIN.
4. The backend then calls SerpApi to fetch live results.
5. The backend checks each result for compatibility, extracts condition and prices, and saves snapshots.
6. The backend returns the results to the frontend.
7. The frontend displays the results with compatibility badges, price stats, and Save buttons.

---

## How to run it locally

### Prerequisites
- **Python 3.11+** is required
- A free **SerpApi** account → get your API key from [serpapi.com/manage-api-key](https://serpapi.com/manage-api-key)

### 1. Clone the repo

In your terminal, use the following commands: 
- git clone https://github.com/k0dakins/Fit-My-Car.git
- cd Fit-My-Car

### 2. Set up the backend

Terminal command:
- cd backend

# Create and activate a virtual environment

Terminal command:
- python -m venv venv
- source venv/bin/activate          # Mac/Linux
- venv\Scripts\activate             # Windows

# Install dependencies

Terminal command:
- pip install flask flask-cors flask-sqlalchemy flask-login python-dotenv requests

### 3. Create your .env file

Inside the backend/ folder, create a file called .env

SERPAPI_KEY=your_serpapi_key_here
SECRET_KEY=your_64_character_secret

Generate the secure SECRET_KEY
Terminal command:
- python -c "import secrets; print(secrets.token_hex(32))"

### 4. Start the backend

Terminal command:
- pyhton app.py

You should see 'Running on http://127.0.0.1:5000

### 5. Start the frontend

The frontend must be started in another terminal from the project root

Terminal command:
- python -m http.server 8000

### 6. Open in your browser
http://127.0.0.1:8000/index.html


--- Project Structure ---

Fit-My-Car/
├── backend/
│   ├── app.py               # Flask app: routes, models, integrations
│   ├── .env                 # Your private keys (not committed)
│   └── instance/
│       └── fitmycar.db      # SQLite database (auto-created)
│
├── index.html               # Search page
├── login.html               # Login / register
├── history.html             # Search history
├── wishlists.html           # List of wishlists
├── wishlist.html            # Detail for one wishlist
│
├── script.js                # Search page logic
├── auth.js                  # Shared auth + API helper + user bar
├── history.js               # History page logic
├── wishlists.js             # Wishlist list logic
├── wishlist.js              # Wishlist detail logic
│
├── style.css                # Shared styles
├── auth.css                 # Auth page styles
├── history.css              # History page styles
├── wishlists.css            # Wishlists list styles
├── wishlist.css             # Wishlist detail styles
│
├── README.md
└── .gitignore