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

function loadYears() {
    let yearDropdown = document.getElementById("year");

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

    makeDropdown.innerHTML =
        '<option value="">Select Make</option>';

    modelDropdown.innerHTML =
        '<option value="">Select Model</option>';

    if (year === "") {
        return;
    }

    try {
        let response = await fetch(
            "http://127.0.0.1:5000/makes"
        );

        let data = await response.json();

        for (let i = 0; i < data.length; i++) {

            if (data[i] === "Genesis" && parseInt(year) < 2017) {
                continue;
            }

            let option = document.createElement("option");

            option.value = data[i];
            option.textContent = data[i];

            makeDropdown.appendChild(option);
        }
    }
    catch (error) {
        console.error("Could not load makes:", error);
    }
}


async function loadModels() {
    let year = document.getElementById("year").value;
    let make = document.getElementById("make").value;

    let modelDropdown = document.getElementById("model");

    modelDropdown.innerHTML =
        '<option value="">Select Model</option>';

    if (year === "" || make === "") {
        return;
    }

    try {
        let response = await fetch(
            "http://127.0.0.1:5000/models?year=" +
            encodeURIComponent(year) +
            "&make=" +
            encodeURIComponent(make)
        );

        let data = await response.json();

        for (let i = 0; i < data.length; i++) {
            let option = document.createElement("option");

            option.value = data[i];
            option.textContent = data[i];

            modelDropdown.appendChild(option);
        }
    }
    catch (error) {
        console.error("Could not load models:", error);
    }
}


loadYears();


