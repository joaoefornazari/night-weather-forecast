document.getElementById("analyzeBtn").addEventListener("click", run);

async function run() {
  const output = document.getElementById("output");
  output.innerHTML = "Getting location...";

  try {
    const position = await getLocation();
    const { latitude, longitude } = position.coords;

    output.innerHTML = "Fetching weather...";

    const data = await fetchWeather(latitude, longitude);
    const result = analyze(data);

    output.innerHTML = render(result);

  } catch (err) {
    console.error(err);
    output.innerHTML = "Error: " + err.message;
  }
}

// 📍 Get user location
function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"));
    } else {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    }
  });
}

// 🌐 Fetch API
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation&timezone=auto`;

  const res = await fetch(url);
  return res.json();
}

// 🧠 Core logic (now testable)
function analyze(data) {
  const times = data.hourly.time;
  const temps = data.hourly.temperature_2m;
  const rain = data.hourly.precipitation;

  const start = new Date();
  start.setHours(18, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  end.setHours(7, 0, 0, 0);

  const filtered = times.map((t, i) => ({
    time: new Date(t),
    temp: temps[i],
    rain: rain[i]
  })).filter(x => x.time >= start && x.time <= end);

  const lowest = Math.min(...filtered.map(x => x.temp));

  let maxDuration = 0;
  let current = 0;

  for (let item of filtered) {
    if (item.temp === lowest) {
      current++;
      maxDuration = Math.max(maxDuration, current);
    } else {
      current = 0;
    }
  }

  const willRain = filtered.some(x => x.rain > 0);

  return { lowest, maxDuration, willRain };
}

// 🎨 Render
function render({ lowest, maxDuration, willRain }) {
  return `
    <strong>Lowest Temperature:</strong> ${lowest}°C<br/>
    <strong>Duration:</strong> ${maxDuration} hour(s)<br/>
    <strong>Rain:</strong> ${willRain ? "Yes 🌧️" : "No ☀️"}
  `;
}
