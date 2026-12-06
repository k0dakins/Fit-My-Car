let currentMode = "vehicle";

// ---------- Mode switching ----------
function setMode(mode) {
    currentMode = mode;
    document.querySelectorAll(".mode-tab").forEach(tab => tab.classList.remove("active"));
    document.getElementById("mode-tab-" + mode).classList.add("active");

    ["vehicle", "part", "vin"].forEach(m => {
        document.getElementById("mode-" + m).classList.toggle("hidden", m !== mode);
    });

    document.getElementById("results").innerHTML = "";
}

// ---------- Dynamic Vehicle Dropdowns (NHTSA API) ----------
function loadYears() {
    let yearDropdown = document.getElementById("year");
    yearDropdown.innerHTML = '<option value="">Select Year</option>';
    
    for (let year = 2026; year >= 1996; year--) {
        let option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearDropdown.appendChild(option);
    }
}

async function loadMakes() {
    let year = document.getElementById("year").value;
    let makeDropdown = document.getElementById("make");
    let modelDropdown = document.getElementById("model");

    makeDropdown.innerHTML = '<option value="">Select Make</option>';
    modelDropdown.innerHTML = '<option value="">Select Model</option>';

    if (year === "") return;

    try {
        let response = await fetch(API_BASE + "/makes");
        let data = await response.json();

        for (let i = 0; i < data.length; i++) {
            // Keep your partner's filter logic
            if (data[i] === "Genesis" && parseInt(year) < 2017) continue;

            let option = document.createElement("option");
            option.value = data[i];
            option.textContent = data[i];
            makeDropdown.appendChild(option);
        }
    } catch (error) {
        console.error("Could not load makes:", error);
    }
}

async function loadModels() {
    let year = document.getElementById("year").value;
    let make = document.getElementById("make").value;
    let modelDropdown = document.getElementById("model");

    modelDropdown.innerHTML = '<option value="">Select Model</option>';

    if (year === "" || make === "") return;

    try {
        let response = await fetch(API_BASE + "/models?year=" + encodeURIComponent(year) + "&make=" + encodeURIComponent(make));
        let data = await response.json();

        for (let i = 0; i < data.length; i++) {
            let option = document.createElement("option");
            option.value = data[i];
            option.textContent = data[i];
            modelDropdown.appendChild(option);
        }
    } catch (error) {
        console.error("Could not load models:", error);
    }
}

// ---------- UI Badges ----------
function renderCompatBadge(level) {
    if (level === "likely") return '<span style="color:#080;">✅ Likely fits</span>';
    if (level === "maybe")  return '<span style="color:#c80;">⚠️ Maybe fits — verify</span>';
    return '<span style="color:#666;">❓ Unknown — verify fitment</span>';
}

function renderCondition(cond) {
    if (!cond || cond === "Unknown") {
        return '<span style="color:#666;">Unknown — check seller\'s page</span>';
    }
    if (cond === "New") return '<span style="color:#080;">🟢 New</span>';
    if (cond === "Used") return '<span style="color:#c80;">🟡 Used</span>';
    if (cond === "Refurbished") return '<span style="color:#06c;">🔵 Refurbished</span>';
    return cond;
}

// ---------- Main search handler ----------
async function searchPart() {
    const results = document.getElementById("results");
    results.innerHTML = "<p>Searching...</p>";

    let url = API_BASE + "/search?mode=" + encodeURIComponent(currentMode);

    try {
        if (currentMode === "vehicle") {
            const part  = document.getElementById("searchInput").value.trim();
            const year  = document.getElementById("year").value;
            const make  = document.getElementById("make").value;
            const model = document.getElementById("model").value;

            if (!part) { results.innerHTML = "<p>Please enter a car part.</p>"; return; }
            if (!year || !make || !model) { results.innerHTML = "<p>Please select year, make, and model.</p>"; return; }

            url += "&year="  + encodeURIComponent(year);
            url += "&make="  + encodeURIComponent(make);
            url += "&model=" + encodeURIComponent(model);
            url += "&part="  + encodeURIComponent(part);

            const saveCheckbox = document.getElementById("save-history");
            if (saveCheckbox && !saveCheckbox.checked) {
                url += "&save_history=0";
            }
        } else if (currentMode === "part") {
            const partNumber = document.getElementById("partNumberInput").value.trim();
            if (!partNumber) { results.innerHTML = "<p>Please enter a part number.</p>"; return; }
            url += "&part_number=" + encodeURIComponent(partNumber);
        } else if (currentMode === "vin") {
            const vin  = document.getElementById("vinInput").value.trim().toUpperCase();
            const part = document.getElementById("vinPartInput").value.trim();
            if (vin.length !== 17) { results.innerHTML = "<p>VIN must be exactly 17 characters.</p>"; return; }
            if (!part) { results.innerHTML = "<p>Please enter a car part.</p>"; return; }
            url += "&vin="  + encodeURIComponent(vin);
            url += "&part=" + encodeURIComponent(part);
        }

        const response = await fetch(url, { credentials: "include" });
        const data = await response.json();

        if (!response.ok) {
            results.innerHTML = `<h2>No Results</h2><p>${data.error || "No matching parts were found."}</p>`;
            return;
        }

        const vehicleLine = data.vehicle
            ? `<p><em>Searching for: ${data.vehicle.year} ${data.vehicle.make} ${data.vehicle.model}</em></p>`
            : "";

        let statsLine = "";
        if (data.price_stats) {
            const s = data.price_stats;
            statsLine = `<p style="background:#f0f8f0; padding:10px; border-radius:4px; border-left:3px solid #080;"><strong>Price range:</strong> $${s.lowest.toFixed(2)} – $${s.highest.toFixed(2)} (avg $${s.average.toFixed(2)} across ${s.count} listings)</p>`;
        }

        results.innerHTML = `<h2>Results</h2>${vehicleLine}${statsLine}`;

        data.results.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "product";
            card.innerHTML = `
                <h3>${item.title || "(untitled)"}</h3>
                <p><strong>Compatibility:</strong> ${renderCompatBadge(item.compatibility)}</p>
                <p><strong>Condition:</strong> ${renderCondition(item.condition)}</p>
                <p><strong>Seller:</strong> ${item.seller || "Unknown"}</p>
                <p><strong>Price:</strong> ${item.price || "Price unavailable"}</p>
                ${item.thumbnail ? `<img src="${item.thumbnail}" width="150" alt="">` : ""}
                <br><br>
                ${item.link ? `<a href="${item.link}" target="_blank" rel="noopener">View Product</a>` : "<p>Product link unavailable</p>"}
                <br><br>
            `;

            const saveBtn = document.createElement("button");
            saveBtn.textContent = "❤ Save to Wishlist";
            saveBtn.className = "save-wishlist-btn";
            saveBtn.addEventListener("click", () => saveToWishlist(item));
            card.appendChild(saveBtn);

            results.appendChild(card);
            const hr = document.createElement("hr");
            results.appendChild(hr);
        });

    } catch (err) {
        console.error(err);
        results.innerHTML = `<h2>Error</h2><p>Could not connect to the search server.</p>`;
    }
}

// ---------- Save to wishlist ---------- 
async function saveToWishlist(item) {
    const user = await getCurrentUser();
    if (!user) {
        alert("Please sign in to save items to a wishlist.");
        window.location.href = "login.html";
        return;
    }

    let wishlists;
    try {
        wishlists = await api("/wishlists");
    } catch (err) {
        alert("Could not load wishlists: " + err.message);
        return;
    }

    let wishlistId;

    if (wishlists.length === 0) {
        const name = prompt("You have no wishlists yet. Name your first one:");
        if (!name || !name.trim()) return;
        try {
            const created = await api("/wishlists", { method: "POST", body: JSON.stringify({ name: name.trim() }) });
            wishlistId = created.id;
        } catch (err) {
            alert("Could not create wishlist: " + err.message);
            return;
        }
    } else {
        const options = wishlists.map((w, i) => `${i + 1}. ${w.name}`).join("\n");
        const extra = `${wishlists.length + 1}. + Create new wishlist`;
        const choice = prompt(`Save to which wishlist?\n\n${options}\n${extra}\n\nEnter a number:`);
        if (!choice) return;

        const num = parseInt(choice, 10);
        if (isNaN(num) || num < 1 || num > wishlists.length + 1) {
            alert("Invalid choice.");
            return;
        }

        if (num === wishlists.length + 1) {
            const name = prompt("Name for the new wishlist:");
            if (!name || !name.trim()) return;
            try {
                const created = await api("/wishlists", { method: "POST", body: JSON.stringify({ name: name.trim() }) });
                wishlistId = created.id;
            } catch (err) {
                alert("Could not create wishlist: " + err.message);
                return;
            }
        } else {
            wishlistId = wishlists[num - 1].id;
        }
    }

    try {
        await api(`/wishlists/${wishlistId}/items`, {
            method: "POST",
            body: JSON.stringify({ title: item.title, price: item.price, seller: item.seller, link: item.link, thumbnail: item.thumbnail }),
        });
        alert(`Saved "${item.title}" to your wishlist.`);
    } catch (err) {
        alert("Could not save item: " + err.message);
    }
}

// Initialize years when script loads
document.addEventListener("DOMContentLoaded", loadYears);