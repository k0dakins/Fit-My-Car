async function searchPart() {
    let search = document.getElementById("searchInput").value;

    let year = document.getElementById("year").value;
    let make = document.getElementById("make").value;
    let model = document.getElementById("model").value;

    let results = document.getElementById("results");

    if (search === "") {
        results.innerHTML = "<p>Please enter a car part.</p>";
        return;
    }

    if (year === "" || make === "" || model === "") {
        results.innerHTML =
            "<p>Please select your vehicle's year, make, and model.</p>";
        return;
    }

    results.innerHTML = "<p>Searching...</p>";

    try {
        let response = await fetch(
            "http://127.0.0.1:5000/search?part=" +
            encodeURIComponent(search) +
            "&year=" +
            encodeURIComponent(year) +
            "&make=" +
            encodeURIComponent(make) +
            "&model=" +
            encodeURIComponent(model)
        );

        let data = await response.json();

        if (!response.ok) {
            results.innerHTML = `
                <h2>No Results Found</h2>
                <p>${data.error || "No matching parts were found."}</p>
            `;
            return;
        }

        results.innerHTML =
            `<h2>Results for ${year} ${make} ${model}</h2>`;

        for (let i = 0; i < data.length; i++) {
            results.innerHTML += `
                <div class="product">

                    <h3>${data[i].title}</h3>

                    <p>
                        <strong>Seller:</strong>
                        ${data[i].seller || "Unknown"}
                    </p>

                    <p>
                        <strong>Price:</strong>
                        ${data[i].price || "Price unavailable"}
                    </p>

                    ${
                        data[i].thumbnail
                        ? `<img src="${data[i].thumbnail}" width="150">`
                        : ""
                    }

                    <br><br>

                    ${
                        data[i].link
                        ? `<a href="${data[i].link}" target="_blank">
                            View Product
                           </a>`
                        : "<p>Product link unavailable</p>"
                    }

                </div>

                <hr>
            `;
        }
    }

    catch (error) {
        console.error(error);

        results.innerHTML = `
            <h2>Error</h2>
            <p>Could not connect to the search server.</p>
        `;
    }
}


function updateModels() {
    let make = document.getElementById("make").value;
    let modelDropdown = document.getElementById("model");

    modelDropdown.innerHTML = '<option value="">Select Model</option>';

    let models = [];

    if (make === "Honda") {
        models = ["Civic", "Accord", "CR-V"];
    }
    else if (make === "Toyota") {
        models = ["Camry", "Corolla", "RAV4"];
    }
    else if (make === "Ford") {
        models = ["F-150", "Mustang", "Escape"];
    }

    for (let i = 0; i < models.length; i++) {
        let option = document.createElement("option");

        option.value = models[i];
        option.textContent = models[i];

        modelDropdown.appendChild(option);
    }
}
