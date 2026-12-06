// config.js — points the frontend at the correct backend
// For local development: use local Flask
// For production (Netlify): use deployed backend

const API_BASE = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? "http://127.0.0.1:5000"
    : "https://fit-my-car.onrender.com";