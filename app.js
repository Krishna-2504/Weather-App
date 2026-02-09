const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const card = document.getElementById("card");
const statusMessage = document.getElementById("statusMessage");

const cityDisplay = document.querySelector(".cityDisplay");
const descDisplay = document.querySelector(".descDisplay");
const tempDisplay = document.querySelector(".tempDisplay");
const humidityDisplay = document.querySelector(".humidityDisplay");
const feelsDisplay = document.querySelector(".feelsDisplay");
const windDisplay = document.querySelector(".windDisplay");
const weatherIcon = document.getElementById("weatherIcon");

const apiKey = "229de08ae6e3cec2522a8886e46adf11";


weatherForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return setStatus("Enter a city name.", true);

  setStatus("Fetching...", false);
  card.classList.remove("show");

  try {
    const data = await fetchWeather(city);
    updateUI(data);
    setStatus("", false);
  } catch (err) {
    setStatus(err.message || "Fetch failed", true);
    card.classList.remove("show");
    console.error(err);
  }
});

async function fetchWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&appid=${apiKey}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) throw new Error("City not found.");
    throw new Error("Unable to fetch weather.");
  }
  return res.json();
}

function updateUI(data) {
  const {
    name,
    main: { temp, humidity, feels_like },
    weather,
    wind,
  } = data;
  const [{ description, id, icon }] = weather;

  cityDisplay.textContent = name;
  descDisplay.textContent = description;
  tempDisplay.textContent = `${Math.round(temp)}°C`;
  humidityDisplay.textContent = `${humidity}%`;
  feelsDisplay.textContent = `${Math.round(feels_like)}°C`;
  windDisplay.textContent = `${wind?.speed ?? "-"} m/s`;

  weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  weatherIcon.alt = description || "";

  card.classList.add("show");
  updateBackground(id);
}

function updateBackground(id) {
  let type = "default";
  if (id >= 200 && id < 300) type = "thunderstorm";
  else if (id >= 300 && id < 600) type = "rain";
  else if (id >= 600 && id < 700) type = "snow";
  else if (id >= 700 && id < 800) type = "mist";
  else if (id === 800) type = "clear";
  else if (id > 800 && id < 900) type = "clouds";
  document.documentElement.setAttribute("data-weather", type);
}

function setStatus(msg = "", isError = false) {
  statusMessage.textContent = msg;
  statusMessage.classList.toggle("error", isError);
  statusMessage.classList.toggle("loading", msg && !isError);
}
