// ============================================================
//  wishlist.js — wishlist detail page (items inside one wishlist)
// ============================================================

function getWishlistId() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get("id"), 10);
    return isNaN(id) ? null : id;
}

async function loadWishlist() {
    const wishlistId = getWishlistId();
    const itemListEl = document.getElementById("item-list");
    const titleEl = document.getElementById("wishlist-title");
    const countEl = document.getElementById("wishlist-count");

    if (wishlistId === null) {
        titleEl.textContent = "Invalid wishlist";
        itemListEl.innerHTML = '<p class="empty-message">No wishlist ID in the URL.</p>';
        return;
    }

    let wishlist;
    try {
        wishlist = await api(`/wishlists/${wishlistId}`);
    } catch (err) {
        if (err.message.includes("401") || err.message.toLowerCase().includes("unauthorized")) {
            window.location.href = "login.html";
            return;
        }
        titleEl.textContent = "Not found";
        itemListEl.innerHTML = '<p class="empty-message">This wishlist doesn\'t exist or doesn\'t belong to you.</p>';
        return;
    }

    titleEl.textContent = wishlist.name;
    const n = wishlist.items.length;
    countEl.textContent = n === 1 ? "1 item" : `${n} items`;

    if (n === 0) {
        itemListEl.innerHTML = '<p class="empty-message">No items in this wishlist yet.</p>';
        return;
    }

    itemListEl.innerHTML = "";
    wishlist.items.forEach(item => itemListEl.appendChild(renderItem(item, wishlistId)));
}

function renderItem(item, wishlistId) {
    const card = document.createElement("div");
    card.className = "item-card";

    if (item.thumbnail) {
        const img = document.createElement("img");
        img.className = "item-thumb";
        img.src = item.thumbnail;
        img.alt = "";
        card.appendChild(img);
    }

    const info = document.createElement("div");
    info.className = "item-info";

    const title = document.createElement("h3");
    title.textContent = item.title || "(untitled)";
    info.appendChild(title);

    if (item.price) {
        const price = document.createElement("p");
        price.innerHTML = `<strong>Price:</strong> ${item.price}`;
        info.appendChild(price);
    }

    if (item.seller) {
        const seller = document.createElement("p");
        seller.innerHTML = `<strong>Seller:</strong> ${item.seller}`;
        info.appendChild(seller);
    }

    card.appendChild(info);

    const actions = document.createElement("div");
    actions.className = "item-actions";

    if (item.link) {
        const link = document.createElement("a");
        link.href = item.link;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "View Product";
        actions.appendChild(link);
    }

    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeItem(wishlistId, item.id, card));
    actions.appendChild(removeBtn);

    card.appendChild(actions);
    return card;
}

async function removeItem(wishlistId, itemId, cardEl) {
    if (!confirm("Remove this item from the wishlist?")) return;

    try {
        await api(`/wishlists/${wishlistId}/items/${itemId}`, { method: "DELETE" });
        cardEl.remove();

        // Update count
        const remaining = document.querySelectorAll(".item-card").length;
        const countEl = document.getElementById("wishlist-count");
        countEl.textContent = remaining === 1 ? "1 item" : `${remaining} items`;

        if (remaining === 0) {
            document.getElementById("item-list").innerHTML =
                '<p class="empty-message">No items in this wishlist yet.</p>';
        }
    } catch (err) {
        alert("Could not remove item: " + err.message);
    }
}

document.addEventListener("DOMContentLoaded", loadWishlist);