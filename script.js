
const OPENWEATHER_API_KEY = "7c0196e0db3d4914fe9c3f26891d01d7";
const FALLBACK_CITY = "Chennai";


const clockEl = document.getElementById('clock');
const dateEl = document.getElementById('date');
const settingsIcon = document.getElementById('settingsIcon');
const themeSelect = document.getElementById('themeSelect');

const alarmsList = document.getElementById('alarmsList');
const setBtn = document.getElementById('setBtn');
const clearAllBtn = document.getElementById('clearAll');
const alarmTimeInput = document.getElementById('alarmTime');
const alarmLabelInput = document.getElementById('alarmLabel');

const popup = document.getElementById('popup');
const popupLabel = document.getElementById('popupLabel');
const stopBtn = document.getElementById('stopBtn');
const snoozeBtn = document.getElementById('snoozeBtn');

const tone = document.getElementById('alarmSound');
const toneSrc = document.getElementById('alarmSrc');
const toneSelect = document.getElementById('toneSelect');
const vibrateChk = document.getElementById('vibrateChk');

const wbCity = document.getElementById('wb-city');
const wbCond = document.getElementById('wb-cond');
const wbTemp = document.getElementById('wb-temp');
const wbMeta = document.getElementById('wb-meta');
const wbIcon = document.getElementById('wb-icon');
const wbCityInput = document.getElementById('wb-city-input');
const wbCityBtn = document.getElementById('wb-city-btn');
const wbLocBtn = document.getElementById('wb-loc-btn');


let alarms = JSON.parse(localStorage.getItem('alarms') || '[]');
let ringingIndex = null;
let vibrate = localStorage.getItem('vibrate') !== 'false';
let theme = localStorage.getItem('theme') || 'gradient';
document.getElementById('vibrateChk').checked = vibrate;
themeSelect.value = theme;


function updateClock(){
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString('en-GB');
  dateEl.textContent = now.toLocaleDateString('en-US', {weekday:'long', month:'short', day:'numeric', year:'numeric'});
  checkAlarms(now);
}
setInterval(updateClock, 1000);
updateClock();


function saveAlarms(){ localStorage.setItem('alarms', JSON.stringify(alarms)); }
function renderAlarms(){
  alarmsList.innerHTML = '';
  if(!alarms.length){ alarmsList.innerHTML = '<div class="small">No alarms set.</div>'; return; }
  alarms.forEach((a,i)=>{
    const d = document.createElement('div');
    d.className = 'alarm-item';
    d.innerHTML = `
  <div>
    <div style="font-weight:600">
      ${a.time} ${a.label ? ('- ' + escapeHtml(a.label)) : ''}
    </div>
    <div>
      <button onclick="editAlarm(${i})">Edit</button>
      <button onclick="deleteAlarm(${i})">Del</button>
    </div>
  </div>
`;

    alarmsList.appendChild(d);
  });
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

setBtn.addEventListener('click', ()=>{
  const t = alarmTimeInput.value;
  if(!t) return alert('Please select time!');
  const label = alarmLabelInput.value.trim();
  alarms.push({time:t, label, triggered:false});
  saveAlarms(); renderAlarms();
  alarmLabelInput.value = '';
});
window.editAlarm = function(i){
  const a = alarms[i];
  const newTime = prompt('Edit time (HH:MM)', a.time);
  if(!newTime) return;
  const newLabel = prompt('Edit label', a.label||'')||'';
  alarms[i] = {time:newTime, label:newLabel, triggered:false};
  saveAlarms(); renderAlarms();
};
window.deleteAlarm = function(i){
  if(!confirm('Delete this alarm?')) return;
  alarms.splice(i,1); saveAlarms(); renderAlarms();
};
clearAllBtn.addEventListener('click', ()=>{
  if(confirm('Clear all alarms?')){ alarms=[]; saveAlarms(); renderAlarms(); }
});
renderAlarms();


function checkAlarms(now){
  const cur = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  alarms.forEach((a,i)=>{
    if(a.time === cur && !a.triggered){
      ringAlarm(i);
      a.triggered = true;
      saveAlarms();
    }
  });
}

function ringAlarm(i){
  ringingIndex = i;
  const a = alarms[i];
  toneSrc.src = toneSelect.value || 'hip-hop.mp3';
  tone.load();
  tone.play().catch(()=>{});
  if(vibrate) navigator.vibrate?.([400,200,400,200]);
  popupLabel.textContent = a.label || 'Alarm';
  popup.style.display = 'flex';
}

stopBtn.addEventListener('click', ()=>{
  tone.pause(); tone.currentTime = 0;
  popup.style.display = 'none';
  if(ringingIndex !== null && alarms[ringingIndex]) {
    alarms[ringingIndex].triggered = true;
    saveAlarms();
  }
  ringingIndex = null;
});

snoozeBtn.addEventListener('click', ()=>{
  if(ringingIndex === null) return;
  const now = new Date();
  now.setMinutes(now.getMinutes() + 5);
  const hh = String(now.getHours()).padStart(2,'0'), mm = String(now.getMinutes()).padStart(2,'0');
  alarms[ringingIndex].time = `${hh}:${mm}`;
  alarms[ringingIndex].triggered = false;
  saveAlarms(); renderAlarms();
  tone.pause(); tone.currentTime = 0;
  popup.style.display = 'none';
  ringingIndex = null;
});


themeSelect.addEventListener('change', (e)=>{ theme = e.target.value; applyTheme(theme); });
function applyTheme(theme){
  const body = document.body;
  body.style.animation = 'none';
  switch(theme){
    case "dark": body.style.background = "#121212"; body.style.color="#fff"; break;
    case "light": body.style.background = "#f8f8f8"; body.style.color="#000"; break;
    case "neon": body.style.background = "radial-gradient(circle,#0f0c29,#302b63,#24243e)"; body.style.color="#0ff"; break;
    default:
      body.style.background = "linear-gradient(-45deg,#ff416c,#ff4b2b,#ff9966,#ff5f6d)";
      body.style.backgroundSize="400% 400%";
      body.style.animation="bgmove 10s ease infinite";
      body.style.color="white";
  }
  localStorage.setItem('theme',theme);
}


vibrateChk.addEventListener('change', (e)=>{ vibrate = e.target.checked; localStorage.setItem('vibrate', vibrate); });


function setWeatherUI({city='—', temp='--', cond='—', hum='--', wind='--', icon='🌡️'} = {}) {
  wbCity.textContent = city;
  wbTemp.textContent = `${temp}°C`;
  wbCond.textContent = cond;
  wbMeta.textContent = `Humidity ${hum}% • Wind ${wind} m/s`;
  wbIcon.textContent = icon;
}

function chooseIcon(cond){
  const lc = (cond||'').toLowerCase();
  if(lc.includes('rain')) return '🌧️';
  if(lc.includes('cloud')) return '☁️';
  if(lc.includes('clear')) return '☀️';
  if(lc.includes('storm')||lc.includes('thunder')) return '⛈️';
  if(lc.includes('snow')) return '❄️';
  if(lc.includes('mist')||lc.includes('fog')||lc.includes('haze')) return '🌫️';
  return '🌡️';
}

async function fetchWeatherByCoords(lat, lon){
  if(!OPENWEATHER_API_KEY) { setWeatherUI({city:'No API Key', cond:'Configure key'}); return; }
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const res = await fetch(url);
    if(!res.ok) throw new Error('API error');
    const d = await res.json();
    setWeatherUI({
      city: d.name,
      temp: Math.round(d.main.temp),
      cond: d.weather[0].description,
      hum: d.main.humidity,
      wind: d.wind.speed,
      icon: chooseIcon(d.weather[0].description)
    });
  }catch(err){
    console.error(err);
    setWeatherUI({city:FALLBACK_CITY, cond:'Unavailable', temp:'--', hum:'--', wind:'--', icon:'⚠️'});
  }
}

async function fetchWeatherByCity(city){
  if(!OPENWEATHER_API_KEY) { setWeatherUI({city:'No API Key', cond:'Configure key'}); return; }
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const res = await fetch(url);
    if(!res.ok) throw new Error('City not found');
    const d = await res.json();
    setWeatherUI({
      city: d.name,
      temp: Math.round(d.main.temp),
      cond: d.weather[0].description,
      hum: d.main.humidity,
      wind: d.wind.speed,
      icon: chooseIcon(d.weather[0].description)
    });
  }catch(err){
    console.error(err);
    setWeatherUI({city:'—', cond:'Weather unavailable', temp:'--', hum:'--', wind:'--', icon:'⚠️'});
  }
}

function initWeather(){
  setWeatherUI({city:'Detecting...', cond:'Fetching…', temp:'--', hum:'--', wind:'--', icon:'🌡️'});
  if(!OPENWEATHER_API_KEY) { setWeatherUI({city:'No API Key', cond:'Configure key'}); return; }
  if('geolocation' in navigator){
    navigator.geolocation.getCurrentPosition((pos)=>{
      fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
    }, (err)=>{
      fetchWeatherByCity(FALLBACK_CITY);
    }, {timeout:8000});
  } else {
    fetchWeatherByCity(FALLBACK_CITY);
  }
}
initWeather();
setInterval(initWeather, 10*60*1000);

wbCityBtn.addEventListener('click', ()=>{
  const c = wbCityInput.value.trim();
  if(!c) return alert('Enter city');
  fetchWeatherByCity(c);
});
wbCityInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter') wbCityBtn.click(); });
wbLocBtn.addEventListener('click', ()=> {
  if('geolocation' in navigator){
    navigator.geolocation.getCurrentPosition((pos)=> fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      (err)=> { alert('Location denied or unavailable'); fetchWeatherByCity(FALLBACK_CITY); }, {timeout:8000});
  } else alert('Geolocation not supported');
});
document.getElementById("settingsIcon").addEventListener("click", function () {
    let panel = document.getElementById("settingsPanel");
    panel.style.display = (panel.style.display === "block") ? "none" : "block";
});


document.body.addEventListener('click', function unlock(){
  tone.play().then(()=>tone.pause()).catch(()=>{});
  document.body.removeEventListener('click', unlock);
});
