# Fit-My-Car

> Search for car parts across the web, save what you find, and compare prices, all in one place.

## Authors

Built by:
Leon Keshishyan, Isac Guzman, Jason Quemquem, and Koda Camacho

> Search for car parts across the web, save what you find, and compare prices — all in one place.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Python](https://img.shields.io/badge/Python-3.11+-blue)
![Flask](https://img.shields.io/badge/Flask-3.x-lightgrey)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow)

**Live demo:** [https://fit-my-car-project.netlify.app/](https://fit-my-car-project.netlify.app/)
**Backend API:** [https://fit-my-car.onrender.com](https://fit-my-car.onrender.com)

---

## About

**Fit-My-Car** is a ful-stack web app that helps car owners and enthusiasts find the right parts for their vehicle. Instead of searching multiple websites, you can look up parts by **vehicle**, **part number**, or **VIN**, and the app pulls live listings from Google Shopping (via SerpApi) complete with prices, sellers, and direct purchase links.

Users can create an account, save searches to their history, and organize parts into named **wishlists** (e.g., "Modification Parts" or "Engine Work"). The app doesn't sell anything itself, instead it points you to where you can buy.

> **Note for reviewers and classmates:** The backend is hosted on Render's free tier. If the site has been inactive for 15+ minutes, the first search or login might take **30-50 seconds** to load while the server wakes up. Subsequent requests will be instant!

---

## Features

### User accounts
- Register with email, username, and password
- Log in / log out with session-based authentication
- Passwords are hashed (never stored in plain text)
- Users only ever see their own data — history, wishlists, and items are scoped per account

### Three ways to search
1. **By vehicle** — year, make, and model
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
- Add items directly from search results via a "❤ Save" button
- Remove individual items
- Everything is private to each user

### Nearby retailers
- One-click link to find auto parts stores near you via Google Maps

### Price snapshots (background)
- Every search quietly records product prices into a database table
- This data will power a future **price history chart** once enough has been collected

---

## Screenshots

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
- **Gunicorn** — production WSGI server (used on Render)

**Database**
- **PostgresSQL** (hosted on Neon) — cloud database for users, history, wishlists, and price snapshots

**Frontend**
- **Vanilla HTML, CSS, and JavaScript** — no framework, no build step

**External APIs**
- **SerpApi (Google Shopping)** — pulls live product listings, prices, and purchase links
- **NHTSA vPIC API (VIN & Vehicle Data)** — decodes VINs into year, make, and model (free, no key required)

**Deployment**
- **Render** — backend hosting
- **Netlify** — frontend hosting

---

## Architecture

       ┌──────────────────────┐                 ┌──────────────────────┐
       │  Frontend (Netlify)  │      HTTPS      │  Backend (Render)    │
       │  HTML / CSS / JS     │ ──────────────► │  Flask API           │
       │                      │                 │  /auth  /search      │
       └──────────────────────┘                 │  /history /wishlists │
                                                └──────────┬───────────┘
                                                           │
                                        ┌──────────────────┼──────────────────┐
                                        │                  │                  │
                                        ▼                  ▼                  ▼
                                 ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
                                 │ PostgreSQL  │    │  SerpApi    │    │   NHTSA     │
                                 │ (Neon Cloud)│    │ (Shopping)  │    │ (VIN Decode)│
                                 └─────────────┘    └─────────────┘    └─────────────┘

- **Frontend** serves static files; it calls the backend using `fetch()`.
- **Backend** handles all logic and talks to the two external APIs.
- **Database** stores users, search history, wishlists, and price snapshots.


The app has three main layers that talk to each other:

**1. Frontend (Browser)**
Static HTML, CSS, and JavaScript files hosted on Netlify. When you search log in, or open a wishlist, the frontend sends a request to the backen using `fetch()`.

**2. Backend (Flask)**
A Python server hosted on Render. It handles all the logic:
- Creating accounts and managing logins
- Validating searches
- Saving data to the database
- Fetching live product data from SerpApi
- Decoding VINs through NHTSA
- Checking each result for vehicle compatability

**3. Database and external services**
- **PostgreSQL (Neon)** stores users, search history, wishlists, and price snapshots 
- **SerpApi** provides the live shopping data (prices, sellers, product links).
- **NHTSA** decodes VINs into a year, make, and model.

**How a search flows through the app:**

1. You pick a vehicle (or enter a VIN) and type a part on the frontend.
2. The frontend sends a request to the backend.
3. For VIN searches, the backend first calls NHTSA to decode the vehicle.
4. The backend then calls SerpApi to fetch live product results.
5. The backend scores each result for compatibility, extracts condition and prices, and stores price snapshots.
6. The backend returns the results to the frontend.
7. The frontend displays the results with compatibility badges, price stats, and Save buttons.

---

# Project File Structure

**Backend**
- `backend/app.py` — the Flask server: all routes, database models, and API integrations
- `backend/.env` — your private keys (not committed)
- `backend/instance/fitmycar.db` — SQLite database (auto-created on first run)

**Frontend pages**
- `index.html` — search page
- `login.html` — login / register page
- `history.html` — search history page
- `wishlists.html` — list of all wishlists
- `wishlist.html` — detail view of one wishlist

**Frontend JavaScript**
- `script.js` — search page logic
- `auth.js` — shared auth helpers, API wrapper, and user bar
- `history.js` — history page logic
- `wishlists.js` — wishlists list logic
- `wishlist.js` — wishlist detail logic

**Frontend styles**
- `style.css` — shared base styles
- `auth.css` — login / register styles
- `history.css` — history page styles
- `wishlists.css` — wishlists list styles
- `wishlist.css` — wishlist detail styles

**Project files**
- `README.md` — this file
- `.gitignore` — files excluded from version control
- `docs/` — screenshots and docs assets

---

## Running locally

See the [local setup guide](#local-setup) below.

### Prerequisites
- Python 3.11+
- A free [SerpApi](https://serpapi.com) account (for a search API key)

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/k0dakins/Fit-My-Car.git
cd Fit-My-Car

# 2. Set up the backend
cd backend
python -m venv venv
source venv/bin/activate       # Mac/Linux
venv\Scripts\activate          # Windows

pip install -r requirements.txt

# 3. Create your .env file in backend/
#    Copy backend/.env.example to backend/.env and fill in:
#    SERPAPI_KEY=your_key_here
#    SECRET_KEY=your_64_char_secret_here

# 4. Start the backend
python app.py

# 5. In a second terminal, start the frontend
cd ..
python -m http.server 8000
open http://127.0.0.1:8000/index.html

---

## Known Limitations 

- **Approximate Compatability:** Without access to paid ACES/PIES fitment data, compatability is a title-matching heuristic. Users are always reminded to verify fitment on the seller's page.
- **Condition is often "Unknown":** Google Shopping doesn't reliably expose part condtion. We extract it when possible and label it honsetsly when not.
- **Price history chart isn't live yet:** Snapshots are being collected in the databade, but they need weeks of data before a chart would be meaningful.
- **No trim field:** Vehicle search covers year/make/model only.
- **No direct purchasing:** By design, the app links out to sellers. 
- **Free-tier wake-up delay:** Render's free tier sleeps the backend after 15 minutes of inactivity. The first request after a nap takes 30-50 seconds.

---

## Future Feature Upgrades

- Price hoistory charts using the collected **price_snapshot** data
- Vehicle profiles saved to each user account
- Wishlist export as CSV or PDF
- Replace **prompt()* modals with styled UI dialogs
- Trim-level search support

---

# Acknowledgements

- **SerpApi** — Google Shopping results via a clean API
- **NHTSA vPIC** — free VIN decoding and vehicle data
- **Flask, SQLAlchemy, and FLask-Login** — the open-source tools that made this possible
