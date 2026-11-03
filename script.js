
const carBrands = [
    "Toyota", "Honda", "Ford", "BMW", "Audi", "Mercedes-Benz", "Nissan", "Hyundai", "Kia", "Chevrolet", "Dodge", "Jeep", "Volkswagen", "Subaru", "Mazda", "Lexus", "Acura", "Tesla", "Volvo", "Porsche", "GMC", "Cadillac", "Buick", "Lincoln", "Mitsubishi", "Infiniti", "Ram"
];

// Get dropdown elements
const carDropdown = document.getElementById("cars");
const yearDropdown = document.getElementById("year");

// Populate car brands
for (let i = 0; i < carBrands.length; i++) {
    const option = document.createElement("option");

    option.value = carBrands[i].toLowerCase();
    option.textContent = carBrands[i];

    carDropdown.appendChild(option);
}

// Populate years (2026 down to 1990)
for (let year = 2026; year >= 1990; year--) {
    const option = document.createElement("option");

    option.value = year;
    option.textContent = year;

    yearDropdown.appendChild(option);
}
