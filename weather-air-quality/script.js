const $ = (id) => document.getElementById(id);
const weatherText = {0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Depositing rime fog",51:"Light drizzle",53:"Drizzle",55:"Dense drizzle",61:"Slight rain",63:"Moderate rain",65:"Heavy rain",71:"Slight snow",73:"Moderate snow",75:"Heavy snow",80:"Rain showers",81:"Rain showers",82:"Violent rain showers",95:"Thunderstorm"};
const weatherEmoji = code => code===0||code===1 ? "☀️" : code===2||code===3 ? "☁️" : [45,48].includes(code) ? "🌫️" : [51,53,55,61,63,65,80,81,82].includes(code) ? "🌧️" : [71,73,75].includes(code) ? "❄️" : "⛈️";
const aqiText = aqi => aqi<=50?"Good":aqi<=100?"Moderate":aqi<=150?"Unhealthy for sensitive groups":aqi<=200?"Unhealthy":aqi<=300?"Very unhealthy":"Hazardous";
async function loadCity(city){
  $("message").textContent="Fetching live data…";
  try{
    const geo=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`).then(r=>r.json());
    if(!geo.results?.length) throw new Error("City not found. Try another city name.");
    const p=geo.results[0], loc=`${p.latitude},${p.longitude}`;
    const [w,a]=await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`).then(r=>r.json()),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${p.latitude}&longitude=${p.longitude}&current=us_aqi`).then(r=>r.json())
    ]);
    const c=w.current, aq=a.current?.us_aqi;
    $("place").textContent=[p.name,p.admin1,p.country].filter(Boolean).join(", ").toUpperCase();
    $("temp").textContent=Math.round(c.temperature_2m);
    $("condition").textContent=weatherText[c.weather_code]||"Current conditions";
    $("weatherIcon").textContent=weatherEmoji(c.weather_code);
    $("feels").textContent=`${Math.round(c.apparent_temperature)}°C`;
    $("humidity").textContent=`${c.relative_humidity_2m}%`;
    $("wind").textContent=`${Math.round(c.wind_speed_10m)} km/h`;
    $("aqi").textContent=aq==null?"N/A":Math.round(aq);
    $("aqiLabel").textContent=aq==null?"AQI unavailable":aqiText(aq);
    $("message").textContent=`Updated from Open-Meteo · ${new Date(c.time).toLocaleString()}`;
  }catch(e){$("message").textContent=e.message+" Check your internet connection and try again.";}
}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();const city=$("cityInput").value.trim();if(city)loadCity(city);});
loadCity("Pune");
