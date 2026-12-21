// Open-Meteo WMO Weather interpretation codes (CC BY 4.0: https://open-meteo.com/)
const WMO_CODES = {
  0: { label: 'Clear Sky', icon: 'sun', advice: 'Crisp visibility — ideal for scenic overlooks, paragliding, and summit treks.' },
  1: { label: 'Mainly Clear', icon: 'sun', advice: 'Great outdoor conditions; pack sunscreen and sunglasses.' },
  2: { label: 'Partly Cloudy', icon: 'cloud-sun', advice: 'Balanced light and comfortable temperatures for full-day exploration.' },
  3: { label: 'Overcast', icon: 'cloud', advice: 'Mild glare — excellent for long walks and photography; keep a light layer handy.' },
  45: { label: 'Foggy', icon: 'fog', advice: 'Reduced visibility on hill roads — check local advisories before early departures.' },
  48: { label: 'Rime Fog', icon: 'fog', advice: 'Cold misty air — wear windproof layers and sturdy grip footwear.' },
  51: { label: 'Light Drizzle', icon: 'drizzle', advice: 'Carry a compact rain shell and waterproof pouch for electronics.' },
  53: { label: 'Moderate Drizzle', icon: 'drizzle', advice: 'Slippery stone trails — waterproof jacket and trekking grip recommended.' },
  55: { label: 'Dense Drizzle', icon: 'rain', advice: 'Best suited for cafe hopping, cultural walks, or backwater covered boats.' },
  61: { label: 'Light Rain', icon: 'rain', advice: 'Pack quick-dry clothing and a rain cover for your daypack.' },
  63: { label: 'Moderate Rain', icon: 'rain', advice: 'Avoid steep river crossings; opt for heritage sites or sheltered experiences.' },
  65: { label: 'Heavy Rain', icon: 'rain', advice: 'Outdoor adventure activities may pause — keep indoor backup plans ready.' },
  71: { label: 'Light Snowfall', icon: 'snow', advice: 'Magical alpine scenery — layer with insulated fleece, gloves, and warm socks.' },
  73: { label: 'Snowfall', icon: 'snow', advice: 'Carry thermal base layers, snow boots, and sunglasses against glare.' },
  75: { label: 'Heavy Snowfall', icon: 'snow', advice: 'Check road clearance for high passes before traveling.' },
  80: { label: 'Rain Showers', icon: 'rain', advice: 'Intermittent showers — start outdoor trips early and carry a poncho.' },
  81: { label: 'Moderate Showers', icon: 'rain', advice: 'Plan flexible slots around passing tropical or mountain showers.' },
  82: { label: 'Heavy Showers', icon: 'storm', advice: 'Avoid water sports and cliff treks until conditions clear.' },
  95: { label: 'Thunderstorm', icon: 'storm', advice: 'Pause trekking, paragliding, and boating until storm cells pass safely.' },
  96: { label: 'Storm with Hail', icon: 'storm', advice: 'Seek indoor shelter and reschedule exposed outdoor excursions.' },
  99: { label: 'Severe Storm', icon: 'storm', advice: 'Stay indoors and coordinate with your local guide for updated timing.' }
};

function interpretWmo(code) {
  return WMO_CODES[code] || { label: 'Fair Weather', icon: 'cloud-sun', advice: 'Check local trail and tide updates with your guide before departing.' };
}

function formatDayName(isoDate, idx) {
  if (idx === 0) return 'Today';
  if (idx === 1) return 'Tomorrow';
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-IN', { weekday: 'short' });
}

function buildPackingAdvice({ temp, humidity, windSpeed, precipSum, code }) {
  const tips = [];
  if (temp >= 30) tips.push('Breathable cotton/linen, SPF 50+ sunscreen, and 2L hydration bottle.');
  else if (temp >= 20) tips.push('Light layered clothing, comfortable walking shoes, and sun protection.');
  else if (temp >= 10) tips.push('Pack a fleece or light down jacket for breezy mornings and evenings.');
  else tips.push('Thermal base layers, insulated jacket, wool cap, and windproof gloves.');

  if (precipSum > 2 || (code >= 51 && code <= 82)) {
    tips.push('Waterproof rain jacket, quick-dry socks, and dry bag for electronics.');
  }
  if (windSpeed >= 25) {
    tips.push('Windbreaker shell recommended; confirm aerial sports (paragliding) availability.');
  }
  if (humidity >= 75 && temp >= 24) {
    tips.push('Warm humid conditions — carry electrolytes and moisture-wicking fabrics.');
  } else if (humidity >= 75 && temp < 15) {
    tips.push('Cold damp air — choose wool or synthetic layers that stay warm when damp.');
  }
  return tips;
}

const SEASONAL_TYPICAL = {
  manali: 'Oct–May: crisp 5°C–20°C alpine weather; June–Sep: lush greenery with monsoon showers.',
  goa: 'Nov–Feb: dry 22°C–32°C coastal skies ideal for scuba; Jun–Sep: dramatic monsoon swells.',
  kerala: 'Sep–Mar: pleasant 23°C–31°C backwaters & misty hills; Jun–Aug: lush Ayurvedic monsoon.',
  mumbai: 'Nov–Feb: breezy 20°C–31°C coastal evenings; Jun–Sep: heavy southwest monsoon.',
  delhi: 'Oct–Mar: cool 10°C–26°C sightseeing weather; Apr–Jun: hot dry summers (35°C–42°C).',
  hyderabad: 'Oct–Feb: mild 16°C–29°C heritage days; Mar–Jun: warm afternoons best explored early.',
  rishikesh: 'Sep–Jun: ideal 14°C–30°C rafting & bungee conditions; Jul–Aug: river rafting pauses.',
  ladakh: 'May–Sep: clear 8°C–22°C high-altitude passes; Oct–Apr: sub-zero winter conditions.'
};

const KNOWN_INDIAN_DESTINATIONS = {
  kerala: { name: 'Kerala (Kochi)', region: 'Kerala', country_code: 'IN', latitude: 9.9312, longitude: 76.2673 },
  goa: { name: 'Goa (Panaji)', region: 'Goa', country_code: 'IN', latitude: 15.4909, longitude: 73.8278 },
  mumbai: { name: 'Mumbai', region: 'Maharashtra', country_code: 'IN', latitude: 19.0760, longitude: 72.8777 },
  delhi: { name: 'New Delhi', region: 'Delhi', country_code: 'IN', latitude: 28.6139, longitude: 77.2090 },
  hyderabad: { name: 'Hyderabad', region: 'Telangana', country_code: 'IN', latitude: 17.3850, longitude: 78.4867 },
  manali: { name: 'Manali', region: 'Himachal Pradesh', country_code: 'IN', latitude: 32.2432, longitude: 77.1892 },
  rishikesh: { name: 'Rishikesh', region: 'Uttarakhand', country_code: 'IN', latitude: 30.0869, longitude: 78.2676 },
  'leh-ladakh': { name: 'Leh, Ladakh', region: 'Ladakh', country_code: 'IN', latitude: 34.1526, longitude: 77.5771 },
  ladakh: { name: 'Leh, Ladakh', region: 'Ladakh', country_code: 'IN', latitude: 34.1526, longitude: 77.5771 },
  sikkim: { name: 'Gangtok, Sikkim', region: 'Sikkim', country_code: 'IN', latitude: 27.3389, longitude: 88.6065 },
  andaman: { name: 'Andaman (Port Blair)', region: 'Andaman & Nicobar', country_code: 'IN', latitude: 11.6234, longitude: 92.7265 },
  coorg: { name: 'Coorg (Madikeri)', region: 'Karnataka', country_code: 'IN', latitude: 12.4244, longitude: 75.7382 },
  kashmir: { name: 'Kashmir (Srinagar)', region: 'Jammu & Kashmir', country_code: 'IN', latitude: 34.0837, longitude: 74.7973 },
  jaisalmer: { name: 'Jaisalmer', region: 'Rajasthan', country_code: 'IN', latitude: 26.9157, longitude: 70.9083 }
};

export async function fetchWeather(city, targetDate = '') {
  const queryCity = (city || 'Manali').trim();

  // Check if targetDate is beyond Open-Meteo's 7-day displayed (or 16-day max) window
  let dateOutOfRange = false;
  let dateNotice = null;
  let selectedDayMatch = null;
  let requestedDateDaysAhead = null;

  if (targetDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(`${targetDate}T00:00:00`);
    if (!Number.isNaN(chosen.getTime())) {
      const diffDays = Math.round((chosen - today) / (1000 * 60 * 60 * 24));
      requestedDateDaysAhead = diffDays;
      if (diffDays > 7) {
        dateOutOfRange = true;
        const normalizedKey = Object.keys(SEASONAL_TYPICAL).find(k => queryCity.toLowerCase().includes(k));
        const seasonal = normalizedKey
          ? SEASONAL_TYPICAL[normalizedKey]
          : 'Plan layered clothing and confirm peak/off-peak conditions with a local Exploria guide closer to departure.';
        dateNotice = {
          requestedDate: targetDate,
          daysAhead: diffDays,
          message: `Open-Meteo live forecasts cover the next 7–16 days only. Your selected date (${targetDate}) is ${diffDays} days away, so we're showing typical seasonal guidance rather than live conditions.`,
          seasonalGuidance: seasonal
        };
      }
    }
  }

  // 1. Resolve coordinates (known Indian regions avoid geocoding state names to foreign towns)
  const normalizedQuery = queryCity.toLowerCase();
  let place = KNOWN_INDIAN_DESTINATIONS[normalizedQuery] || null;

  if (!place) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryCity)}&count=5&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) {
      throw new Error('Unable to reach Open-Meteo geocoding service.');
    }
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      return {
        notFound: true,
        city: queryCity,
        message: `No matching location found for "${queryCity}". Try a nearby city like Manali, Goa, Kerala, Mumbai, Delhi, or Hyderabad.`
      };
    }

    // Prefer Indian match if ambiguous, else top hit
    place = geoData.results.find(r => r.country_code === 'IN') || geoData.results[0];
  }

  const { latitude, longitude, name, country, country_code, admin1, region } = place;

  // 2. Fetch live current conditions + 7-day forecast from Open-Meteo
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum` +
    `&timezone=auto&forecast_days=7`;

  const weatherRes = await fetch(forecastUrl);
  if (!weatherRes.ok) {
    throw new Error('Unable to fetch forecast from Open-Meteo.');
  }
  const wData = await weatherRes.json();

  const current = wData.current || {};
  const daily = wData.daily || {};
  const currentMeta = interpretWmo(current.weather_code);

  const forecast = (daily.time || []).map((isoDate, idx) => {
    const code = daily.weather_code?.[idx] ?? 0;
    const meta = interpretWmo(code);
    return {
      date: isoDate,
      day: formatDayName(isoDate, idx),
      temp_max: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
      temp_min: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
      precipitation_sum: Number((daily.precipitation_sum?.[idx] ?? 0).toFixed(1)),
      weather_code: code,
      condition: meta.label,
      icon: meta.icon,
      advice: meta.advice
    };
  });

  if (targetDate && !dateOutOfRange) {
    selectedDayMatch = forecast.find(d => d.date === targetDate) || null;
  }

  const todayPrecip = forecast[0]?.precipitation_sum ?? 0;
  const currentTemp = current.temperature_2m ?? 22;
  const recommendation =
    currentTemp <= 2
      ? `Freezing conditions (${Math.round(currentTemp)}°C) — dress in heavy thermal layers and confirm road & trail access locally.`
      : currentMeta.advice;
  const packingTips = buildPackingAdvice({
    temp: currentTemp,
    humidity: current.relative_humidity_2m ?? 50,
    windSpeed: current.wind_speed_10m ?? 10,
    precipSum: todayPrecip,
    code: current.weather_code ?? 0
  });

  return {
    city: name,
    region: admin1 || region || '',
    country: country_code || country || '',
    latitude,
    longitude,
    temp: Math.round(current.temperature_2m ?? 0),
    feels_like: Math.round(current.temperature_2m ?? 0),
    condition: currentMeta.label,
    description: currentMeta.label,
    weather_code: current.weather_code ?? 0,
    icon: currentMeta.icon,
    humidity: Math.round(current.relative_humidity_2m ?? 0),
    wind_speed: Number((current.wind_speed_10m ?? 0).toFixed(1)),
    precipitation_today: todayPrecip,
    recommendation,
    packing_tips: packingTips,
    forecast,
    selected_date: targetDate || null,
    selected_day_forecast: selectedDayMatch,
    date_out_of_range: dateOutOfRange,
    date_notice: dateNotice,
    requested_days_ahead: requestedDateDaysAhead,
    source: 'Open-Meteo Live Weather API (CC BY 4.0)',
    attribution: 'Weather data by Open-Meteo.com'
  };
}
