// ============================================================
//  history.js — search history page
// ============================================================

async function loadHistory() {
    const listEl = document.getElementById("history-list");
    listEl.innerHTML = "<p>Loading...</p>";

    let rows;
    try {
        rows = await api("/history");
    } catch (err) {
        // Not logged in → redirect
        window.location.href = "login.html";
        return;
    }

    if (!rows || rows.length === 0) {
        listEl.innerHTML = '<p class="empty-message">No searches yet.</p>';
        return;
    }

    listEl.innerHTML = "";
    rows.forEach(row => listEl.appendChild(renderRow(row)));
}

function renderRow(row) {
    const card = document.createElement("div");
    card.className = "history-card";
    card.dataset.id = row.id;

    const info = document.createElement("div");
    info.className = "history-info";

    const title = document.createElement("h3");
    title.textContent = row.query || "(no query text)";
    info.appendChild(title);

    // Description line depends on mode
    const desc = document.createElement("p");
    if (row.mode === "vehicle") {
        desc.textContent = `Vehicle: ${row.year} ${row.make} ${row.model}`;
    } else if (row.mode === "part") {
        desc.textContent = `Part number: ${row.part_number}`;
    } else if (row.mode === "vin") {
        desc.textContent = `VIN: ${row.vin} (${row.year} ${row.make} ${row.model})`;
    } else {
        desc.textContent = `Mode: ${row.mode}`;
    }
    info.appendChild(desc);

    const date = document.createElement("p");
    date.className = "history-date";
    date.textContent = new Date(row.created_at).toLocaleString();
    info.appendChild(date);

    card.appendChild(info);

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteRow(row.id, card));
    card.appendChild(delBtn);

    return card;
}

async function deleteRow(id, cardEl) {
    if (!confirm("Delete this search from your history?")) return;

    try {
        await api(`/history/${id}`, { method: "DELETE" });
        cardEl.remove();

        // If no rows remain, show the empty message
        if (!document.querySelector(".history-card")) {
            document.getElementById("history-list").innerHTML =
                '<p class="empty-message">No searches yet.</p>';
        }
    } catch (err) {
        alert("Could not delete: " + err.message);
    }
}

async function clearAll() {
    if (!confirm("Clear your entire search history? This cannot be undone.")) return;

    try {
        await api("/history", { method: "DELETE" });
        document.getElementById("history-list").innerHTML =
            '<p class="empty-message">No searches yet.</p>';
    } catch (err) {
        alert("Could not clear history: " + err.message);
    }
}

// Wire it up
document.addEventListener("DOMContentLoaded", () => {
    loadHistory();
    document.getElementById("clear-all-btn").addEventListener("click", clearAll);
});
