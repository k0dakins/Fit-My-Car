// ============================================================
//  auth.js — shared auth logic for Fit-My-Car
// ============================================================

const AUTH_API_BASE = "http://127.0.0.1:5000";

// ---------- Small helper to call the backend ----------
async function api(path, options = {}) {
    const response = await fetch(AUTH_API_BASE + path, {
        credentials: "include",  // ← sends/receives session cookies
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || data.message || `HTTP ${response.status}`);
    }
    return data;
}

// ---------- Tab switching on login.html ----------
function showTab(which) {
    document.getElementById("tab-login").classList.toggle("active", which === "login");
    document.getElementById("tab-register").classList.toggle("active", which === "register");

    document.getElementById("login-form").classList.toggle("hidden", which !== "login");
    document.getElementById("register-form").classList.toggle("hidden", which !== "register");

    setMessage("", "");
}

// ---------- Show error / success message ----------
function setMessage(text, kind) {
    const el = document.getElementById("auth-message");
    if (!el) return;
    el.textContent = text;
    el.className = "auth-message" + (kind ? " " + kind : "");
}

// ---------- LOGIN ----------
async function handleLogin(event) {
    event.preventDefault();
    setMessage("Logging in...", "");

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {
        const user = await api("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        setMessage(`Welcome back, ${user.username}!`, "success");
        setTimeout(() => (window.location.href = "index.html"), 800);
    } catch (err) {
        setMessage(err.message, "error");
    }
}

// ---------- REGISTER ----------
async function handleRegister(event) {
    event.preventDefault();
    setMessage("Creating account...", "");

    const email = document.getElementById("register-email").value.trim();
    const username = document.getElementById("register-username").value.trim();
    const password = document.getElementById("register-password").value;

    try {
        const user = await api("/auth/register", {
            method: "POST",
            body: JSON.stringify({ email, username, password }),
        });
        setMessage(`Account created — welcome, ${user.username}!`, "success");
        setTimeout(() => (window.location.href = "index.html"), 800);
    } catch (err) {
        setMessage(err.message, "error");
    }
}

// ---------- LOGOUT ----------
async function handleLogout() {
    try {
        await api("/auth/logout", { method: "POST" });
    } catch (err) {
        console.warn("logout error (ignored):", err.message);
    }
    window.location.href = "login.html";
}

// ---------- Check who's logged in ----------
async function getCurrentUser() {
    try {
        return await api("/auth/me");
    } catch {
        return null;
    }
}

// ---------- Auto-redirect if already logged in on login.html ----------
async function redirectIfLoggedIn() {
    if (!document.getElementById("login-form")) return;
    const user = await getCurrentUser();
    if (user) window.location.href = "index.html";
}

// Run on page load (only does something on login.html)
document.addEventListener("DOMContentLoaded", redirectIfLoggedIn);

// ---------- User bar (top of index.html) ----------
async function renderUserBar() {
    const bar = document.getElementById("user-bar");
    if (!bar) return;

    const user = await getCurrentUser();

    if (user) {
        bar.innerHTML = `
            <span>Hello, <strong>${user.username}</strong> </span>
            <a href="wishlists.html">Wishlists</a>
            <a href="history.html">History</a> 
            <button id="logout-btn">Log Out</button>
        `;
        document.getElementById("logout-btn").addEventListener("click", handleLogout);
    } else {
        bar.innerHTML = `<a href="login.html">Sign In</a>`;
    }
}

document.addEventListener("DOMContentLoaded", renderUserBar);
