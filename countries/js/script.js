let countries = [];
let filteredCountries = [];
let currentPage = 1;
const itemsPerPage = 16;
const api_key = ""; 
let searchTimeout;

async function fetchData() {
  try {
    const response = await fetch("https://restcountries.com/v3.1/independent?status=true");
    countries = await response.json();
    filteredCountries = [...countries];
    renderPage(1);
    renderPagination();
  } catch (err) {
    console.error(err);
  }
}

function renderPage(page) {
  currentPage = page;
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageData = filteredCountries.slice(start, end);

  const cardContainer = document.getElementById("cardContainer");
  cardContainer.innerHTML = pageData.map(country => `
    <div class="country-card" onclick='openModal(${JSON.stringify(country)})'>
      <img src="${country.flags.png}" alt="">
      <h2>${country.name.common}</h2>
    </div>
  `).join("");

  if (pageData.length === 0) {
    cardContainer.innerHTML = `<p class="no-results">No countries found.</p>`;
  }
}

function renderPagination() {
  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
  const pagination = document.getElementById("pagination");
  pagination.innerHTML = "";

  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.innerText = i;
    if (i === currentPage) btn.classList.add("active");
    btn.onclick = () => {
      renderPage(i);
      renderPagination();
    };
    pagination.appendChild(btn);
  }
}

async function openModal(country) {
  const currency = country.currencies ? Object.values(country.currencies)[0] : null;
  const lat = country.latlng?.[0];
  const lon = country.latlng?.[1];
  const weatherId = "weather-" + country.cca3; // unique ID

  document.getElementById("modalBody").innerHTML = `
    <h2>${country.name.official}</h2>
    <p><b>Capital:</b> ${country.capital?.[0] || "N/A"}</p>
    <p><b>Currency:</b> ${currency ? currency.name + " (" + currency.symbol + ")" : "N/A"}</p>
    <p><b>Latitude:</b> ${lat}</p>
    <p><b>Longitude:</b> ${lon}</p>
    <p><b>Borders:</b> ${country.borders?.join(", ") || "None"}</p>
    <p id="${weatherId}"><b>Weather:</b> Loading...</p>
  `;

  document.getElementById("modal").style.display = "block";

  if (lat && lon) {
    await weatherData(lat, lon, weatherId);
  }
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}
function handleSearch(e) {
  clearTimeout(searchTimeout);
  const value = e.target.value.toLowerCase().trim();

  searchTimeout = setTimeout(() => {
    filteredCountries = value
      ? countries.filter(c => c.name.common.toLowerCase().includes(value))
      : [...countries];

    currentPage = 1;
    renderPage(currentPage);
    renderPagination();
  }, 200); 
}

async function weatherData(lat, lon, elementId) {
  try {
    if (!api_key) {
      document.getElementById(elementId).innerHTML = "<b>Weather:</b> API key missing";
      return;
    }

    const locationRes = await fetch(
      `https://dataservice.accuweather.com/locations/v1/cities/geoposition/search?apikey=${api_key}&q=${lat},${lon}`
    );
    const locationData = await locationRes.json();
    const locationKey = locationData.Key;

    const weatherRes = await fetch(
      `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}?apikey=${api_key}`
    );
    const weatherData = await weatherRes.json();

    const temp = weatherData[0]?.Temperature?.Metric?.Value ?? "N/A";
    document.getElementById(elementId).innerHTML = `<b>Weather:</b> ${temp} °C`;
  } catch (error) {
    console.error("Error:", error);
    document.getElementById(elementId).innerHTML = "<b>Weather:</b> Not available";
  }
}

fetchData();
