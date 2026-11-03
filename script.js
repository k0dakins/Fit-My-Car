
const carBrands = [
    "Toyota", "Honda", "Ford", "BMW", "Audi", "Mercedes-Benz", "Nissan", "Hyundai", "Kia", "Chevrolet", "Dodge", "Jeep", "Volkswagen", "Subaru", "Mazda", "Lexus", "Acura", "Tesla", "Volvo", "Porsche", "GMC", "Cadillac", "Buick", "Lincoln", "Mitsubishi", "Infiniti", "Ram"
];

const carModels = {
    Toyota: ["Camry", "Corolla", "RAV4", "Prius", "Tacoma"],
    Honda: ["Civic", "Accord", "CR-V", "Pilot", "Odyssey"],
    Ford: ["Mustang", "F-150", "Explorer", "Escape", "Bronco"],
    BMW: ["3 Series", "5 Series", "X3", "X5", "M3"],
    Audi: ["A3", "A4", "A6", "Q5", "Q7"],
    Mercedes_Benz: ["C-Class", "E-Class", "GLC", "GLE", "S-Class"],
    Nissan: ["Altima", "Sentra", "Rogue", "Murano", "Pathfinder"],
    Hyundai: ["Elantra", "Sonata", "Tucson", "Santa Fe", "Kona"],
    Kia: ["Soul", "Sportage", "Sorento", "Optima", "Stinger"],
    Chevrolet: ["Malibu", "Equinox", "Traverse", "Silverado", "Camaro"],
    Dodge: ["Charger", "Challenger", "Durango", "Journey", "Grand Caravan"],
    Jeep: ["Wrangler", "Grand Cherokee", "Cherokee", "Compass", "Renegade"],
    Volkswagen: ["Golf", "Passat", "Tiguan", "Atlas", "Jetta"],
    Subaru: ["Impreza", "Outback", "Forester", "Crosstrek", "Legacy"],
    Mazda: ["Mazda3", "Mazda6", "CX-5", "CX-9", "MX-5 Miata"],
    Lexus: ["IS", "ES", "RX", "NX", "LC"],
    Acura: ["ILX", "TLX", "RDX", "MDX", "NSX"],
    Tesla: ["Model S", "Model 3", "Model X", "Model Y", "Cybertruck"],
    Volvo: ["S60", "S90", "XC40", "XC60", "XC90"],
    Porsche: ["911", "Cayenne", "Macan", "Panamera", "Taycan"],
    GMC: ["Sierra", "Terrain", "Acadia", "Yukon", "Canyon"],
    Cadillac: ["CT4", "CT5", "XT4", "XT5", "Escalade"],
    Buick: ["Encore", "Envision", "Enclave", "Regal", "LaCrosse"],
    Lincoln: ["MKZ", "Continental", "Nautilus", "Aviator", "Navigator"],
    Mitsubishi: ["Outlander", "Eclipse Cross", "Mirage", "Lancer", "ASX"],
    Infiniti: ["Q50", "Q60", "QX50", "QX60", "QX80"],
    Ram: ["1500", "2500", "3500", "ProMaster City", "ProMaster"]
};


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
