// ============================================================
//  wishlists.js — wishlist list page
// ============================================================

async function loadWishlists() {
    const listEl = document.getElementById("wishlist-list");
    listEl.innerHTML = "<p>Loading...</p>";

    let wishlists;
    try {
        wishlists = await api("/wishlists");
    } catch (err) {
        window.location.href = "login.html";
        return;
    }

    if (!wishlists || wishlists.length === 0) {
        listEl.innerHTML = '<p class="empty-message">No wishlists yet. Create one to start saving parts!</p>';
        return;
    }

    listEl.innerHTML = "";
    wishlists.forEach(w => listEl.appendChild(renderWishlist(w)));
}

function renderWishlist(w) {
    const card = document.createElement("div");
    card.className = "wishlist-card";

    const info = document.createElement("div");
    info.className = "wishlist-info";

    const title = document.createElement("h3");
    title.textContent = w.name;
    info.appendChild(title);

    const count = document.createElement("p");
    const n = w.item_count;
    count.textContent = n === 1 ? "1 item" : `${n} items`;
    info.appendChild(count);

    // Clicking the info area → open the wishlist detail page
    info.addEventListener("click", () => {
        window.location.href = `wishlist.html?id=${w.id}`;
    });
    info.style.cursor = "pointer";

    card.appendChild(info);

    const buttons = document.createElement("div");
    buttons.className = "wishlist-buttons";

    const renameBtn = document.createElement("button");
    renameBtn.textContent = "Rename";
    renameBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        renameWishlist(w);
    });
    buttons.appendChild(renameBtn);

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteWishlist(w);
    });
    buttons.appendChild(delBtn);

    card.appendChild(buttons);
    return card;
}

async function createWishlist() {
    const name = prompt("Name for the new wishlist:");
    if (!name || !name.trim()) return;

    try {
        await api("/wishlists", {
            method: "POST",
            body: JSON.stringify({ name: name.trim() }),
        });
        loadWishlists();
    } catch (err) {
        alert("Could not create wishlist: " + err.message);
    }
}

async function renameWishlist(w) {
    const newName = prompt("New name for this wishlist:", w.name);
    if (!newName || !newName.trim() || newName.trim() === w.name) return;

    try {
        await api(`/wishlists/${w.id}`, {
            method: "PUT",
            body: JSON.stringify({ name: newName.trim() }),
        });
        loadWishlists();
    } catch (err) {
        alert("Could not rename wishlist: " + err.message);
    }
}

async function deleteWishlist(w) {
    if (!confirm(`Delete the wishlist "${w.name}"? All items inside will be removed.`)) return;

    try {
        await api(`/wishlists/${w.id}`, { method: "DELETE" });
        loadWishlists();
    } catch (err) {
        alert("Could not delete wishlist: " + err.message);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadWishlists();
    document.getElementById("new-wishlist-btn").addEventListener("click", createWishlist);
});