const API_BASE = "http://127.0.0.1:5000";
let currentMode = "vehicle";

// ---------- Mode switching ----------
function setMode(mode) {
    currentMode = mode;

    // Toggle tab active state
    document.querySelectorAll(".mode-tab").forEach(tab => tab.classList.remove("active"));
    document.getElementById("mode-tab-" + mode).classList.add("active");

    // Show/hide sections
    ["vehicle", "part", "vin"].forEach(m => {
        document.getElementById("mode-" + m).classList.toggle("hidden", m !== mode);
    });

    document.getElementById("results").innerHTML = "";
}

// ---------- Populate models dropdown ----------
function updateModels() {
    const make = document.getElementById("make").value;
    const modelDropdown = document.getElementById("model");

    modelDropdown.innerHTML = '<option value="">Select Model</option>';

    const models = {
        Honda: ["Civic", "Accord", "CR-V"],
        Toyota: ["Camry", "Corolla", "RAV4"],
        Ford: ["F-150", "Mustang", "Escape"],
    }[make] || [];

    models.forEach(m => {
        const option = document.createElement("option");
        option.value = m;
        option.textContent = m;
        modelDropdown.appendChild(option);
    });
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
            results.innerHTML = `
                <h2>No Results</h2>
                <p>${data.error || "No matching parts were found."}</p>
            `;
            return;
        }

        // ---- Render results ----
        const vehicleLine = data.vehicle
            ? `<p><em>Searching for: ${data.vehicle.year} ${data.vehicle.make} ${data.vehicle.model}</em></p>`
            : "";

        results.innerHTML = `<h2>Results</h2>${vehicleLine}`;

        data.results.forEach(item => {
            results.innerHTML += `
                <div class="product">
                    <h3>${item.title || "(untitled)"}</h3>
                    <p><strong>Seller:</strong> ${item.seller || "Unknown"}</p>
                    <p><strong>Price:</strong> ${item.price || "Price unavailable"}</p>
                    ${item.thumbnail ? `<img src="${item.thumbnail}" width="150" alt="">` : ""}
                    <br><br>
                    ${item.link
                        ? `<a href="${item.link}" target="_blank" rel="noopener">View Product</a>`
                        : "<p>Product link unavailable</p>"}
                </div>
                <hr>
            `;
        });

    } catch (err) {
        console.error(err);
        results.innerHTML = `
            <h2>Error</h2>
            <p>Could not connect to the search server.</p>
        `;
    }
}


