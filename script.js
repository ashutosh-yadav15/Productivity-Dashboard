const dashboard = document.getElementById('dashboard');
const featureStage = document.getElementById('featureStage');
const backBtn = document.getElementById('backBtn');
const featureCards = document.querySelectorAll('.feature-card');
const featureSections = document.querySelectorAll('.feature');

let activeFeature = null;

function openFeature(name) {
  if (activeFeature === name) return;
  featureSections.forEach(function (section) {
    section.classList.toggle('hidden', section.dataset.feature !== name);
  });
  dashboard.classList.add('hidden');
  featureStage.classList.remove('hidden');
  activeFeature = name;
}

function closeFeature() {
  featureStage.classList.add('hidden');
  dashboard.classList.remove('hidden');
  activeFeature = null;
}

featureCards.forEach(function (card) {
  card.addEventListener('click', function () {
    openFeature(card.dataset.feature);
  });
});

backBtn.addEventListener('click', closeFeature);


const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

function applyThemeIcon() {
  const current = document.documentElement.getAttribute('data-theme');
  themeIcon.textContent = current === 'light' ? '☀' : '☾';
}

themeToggle.addEventListener('click', function () {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('deskline-theme', next);
  applyThemeIcon();
});

applyThemeIcon();


const clockTime = document.getElementById('clockTime');
const clockDate = document.getElementById('clockDate');
const bgLayer = document.getElementById('bgLayer');

function pad(value) {
  return value < 10 ? '0' + value : String(value);
}

function updateClock() {
  const now = new Date();
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());
  clockTime.textContent = hours + ':' + minutes + ':' + seconds;

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  clockDate.textContent = days[now.getDay()] + ', ' + now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear();
}

function updateBackground() {
  const hour = new Date().getHours();
  let stage = 'tod-night';
  if (hour >= 5 && hour < 11) stage = 'tod-morning';
  else if (hour >= 11 && hour < 17) stage = 'tod-afternoon';
  else if (hour >= 17 && hour < 21) stage = 'tod-evening';

  bgLayer.classList.remove('tod-morning', 'tod-afternoon', 'tod-evening', 'tod-night');
  bgLayer.classList.add(stage);
}

updateClock();
updateBackground();
setInterval(updateClock, 1000);
setInterval(updateBackground, 15 * 60 * 1000);


const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const todoPreview = document.getElementById('todoPreview');

let todos = JSON.parse(localStorage.getItem('deskline-todos') || '[]');

function saveTodos() {
  localStorage.setItem('deskline-todos', JSON.stringify(todos));
}

function renderTodos() {
  todoList.innerHTML = '';

  if (todos.length === 0) {
    todoList.innerHTML = '<li class="empty-note">Nothing on your plate right now.</li>';
  }

  todos.forEach(function (todo) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '') + (todo.important ? ' important' : '');
    li.dataset.id = todo.id;
    li.innerHTML =
      '<span class="task-text">' + escapeHtml(todo.text) + '</span>' +
      '<button data-action="important" title="Mark important">★</button>' +
      '<button data-action="complete" title="Mark complete">✓</button>' +
      '<button data-action="delete" title="Delete task">✕</button>';
    todoList.appendChild(li);
  });

  const pending = todos.filter(function (t) { return !t.completed; }).length;
  todoPreview.textContent = todos.length === 0 ? 'No tasks yet' : pending + ' of ' + todos.length + ' pending';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

todoForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const value = todoInput.value.trim();
  if (!value) return;
  todos.push({ id: Date.now(), text: value, completed: false, important: false });
  todoInput.value = '';
  saveTodos();
  renderTodos();
});

todoList.addEventListener('click', function (event) {
  const button = event.target.closest('button');
  if (!button) return;
  const li = button.closest('.todo-item');
  const id = Number(li.dataset.id);
  const todo = todos.find(function (t) { return t.id === id; });
  if (!todo) return;

  const action = button.dataset.action;
  if (action === 'complete') todo.completed = !todo.completed;
  if (action === 'important') todo.important = !todo.important;
  if (action === 'delete') todos = todos.filter(function (t) { return t.id !== id; });

  saveTodos();
  renderTodos();
});

renderTodos();


const goalForm = document.getElementById('goalForm');
const goalInput = document.getElementById('goalInput');
const goalsList = document.getElementById('goalsList');
const goalsProgress = document.getElementById('goalsProgress');
const goalsPreview = document.getElementById('goalsPreview');

let goals = JSON.parse(localStorage.getItem('deskline-goals') || '[]');

function saveGoals() {
  localStorage.setItem('deskline-goals', JSON.stringify(goals));
}

function renderGoals() {
  goalsList.innerHTML = '';

  if (goals.length === 0) {
    goalsList.innerHTML = '<li class="empty-note">Set a goal to start tracking your day.</li>';
  }

  goals.forEach(function (goal) {
    const li = document.createElement('li');
    li.className = 'goal-item' + (goal.completed ? ' completed' : '');
    li.dataset.id = goal.id;
    li.innerHTML =
      '<span class="goal-text">' + escapeHtml(goal.text) + '</span>' +
      '<button data-action="toggle" title="Mark done">✓</button>' +
      '<button data-action="delete" title="Remove goal">✕</button>';
    goalsList.appendChild(li);
  });

  const done = goals.filter(function (g) { return g.completed; }).length;
  const summary = done + ' of ' + goals.length + ' completed';
  goalsProgress.textContent = summary;
  goalsPreview.textContent = summary;
}

goalForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const value = goalInput.value.trim();
  if (!value) return;
  goals.push({ id: Date.now(), text: value, completed: false });
  goalInput.value = '';
  saveGoals();
  renderGoals();
});

goalsList.addEventListener('click', function (event) {
  const button = event.target.closest('button');
  if (!button) return;
  const li = button.closest('.goal-item');
  const id = Number(li.dataset.id);
  const goal = goals.find(function (g) { return g.id === id; });
  if (!goal) return;

  if (button.dataset.action === 'toggle') goal.completed = !goal.completed;
  if (button.dataset.action === 'delete') goals = goals.filter(function (g) { return g.id !== id; });

  saveGoals();
  renderGoals();
});

renderGoals();


const plannerGrid = document.getElementById('plannerGrid');
const plannerPreview = document.getElementById('plannerPreview');
const plannerHours = [];
for (let h = 6; h <= 23; h++) plannerHours.push(h);

let plannerData = JSON.parse(localStorage.getItem('deskline-planner') || '{}');

function formatHour(hour) {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  let display = hour % 12;
  if (display === 0) display = 12;
  return display + ' ' + suffix;
}

function renderPlanner() {
  plannerGrid.innerHTML = '';
  const currentHour = new Date().getHours();

  plannerHours.forEach(function (hour) {
    const wrapper = document.createElement('div');
    wrapper.className = 'planner-slot' + (hour === currentHour ? ' current-hour' : '');

    const time = document.createElement('span');
    time.className = 'planner-time';
    time.textContent = formatHour(hour);

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Nothing planned';
    input.value = plannerData[hour] || '';
    input.dataset.hour = hour;

    wrapper.appendChild(time);
    wrapper.appendChild(input);
    plannerGrid.appendChild(wrapper);
  });

  updatePlannerPreview();
}

function updatePlannerPreview() {
  const currentHour = new Date().getHours();
  if (plannerData[currentHour]) {
    plannerPreview.textContent = 'Now: ' + plannerData[currentHour];
    return;
  }
  const upcoming = plannerHours.find(function (hour) { return hour > currentHour && plannerData[hour]; });
  plannerPreview.textContent = upcoming ? 'Next: ' + plannerData[upcoming] : 'Nothing scheduled';
}

plannerGrid.addEventListener('input', function (event) {
  const input = event.target;
  if (input.tagName !== 'INPUT') return;
  const hour = input.dataset.hour;
  if (input.value.trim()) {
    plannerData[hour] = input.value;
  } else {
    delete plannerData[hour];
  }
  localStorage.setItem('deskline-planner', JSON.stringify(plannerData));
  updatePlannerPreview();
});

renderPlanner();


const pomodoroTime = document.getElementById('pomodoroTime');
const pomodoroLabel = document.getElementById('pomodoroLabel');
const pomodoroPreview = document.getElementById('pomodoroPreview');
const pomodoroStart = document.getElementById('pomodoroStart');
const pomodoroPause = document.getElementById('pomodoroPause');
const pomodoroReset = document.getElementById('pomodoroReset');

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

let secondsLeft = WORK_SECONDS;
let sessionType = 'work';
let timerId = null;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return pad(minutes) + ':' + pad(seconds);
}

function renderPomodoro() {
  pomodoroTime.textContent = formatTime(secondsLeft);
  pomodoroLabel.textContent = sessionType === 'work' ? 'Work session' : 'Break';
  pomodoroPreview.textContent = formatTime(secondsLeft) + (timerId ? ' — running' : ' — ready');
}

function tick() {
  secondsLeft -= 1;
  if (secondsLeft <= 0) {
    clearInterval(timerId);
    timerId = null;
    sessionType = sessionType === 'work' ? 'break' : 'work';
    secondsLeft = sessionType === 'work' ? WORK_SECONDS : BREAK_SECONDS;
    renderPomodoro();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(sessionType === 'work' ? 'Break is over — back to work' : 'Nice work — take a break');
    }
    return;
  }
  renderPomodoro();
}

pomodoroStart.addEventListener('click', function () {
  if (timerId) return;
  timerId = setInterval(tick, 1000);
  renderPomodoro();
});

pomodoroPause.addEventListener('click', function () {
  clearInterval(timerId);
  timerId = null;
  renderPomodoro();
});

pomodoroReset.addEventListener('click', function () {
  clearInterval(timerId);
  timerId = null;
  sessionType = 'work';
  secondsLeft = WORK_SECONDS;
  renderPomodoro();
});

renderPomodoro();


const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');

const fallbackQuotes = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Well done is better than well said.', author: 'Benjamin Franklin' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Anonymous' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' }
];

let quotePool = [];

async function loadQuotePool() {
  try {
    const response = await fetch('https://type.fit/api/quotes');
    if (!response.ok) throw new Error('bad response');
    const data = await response.json();
    quotePool = data
      .filter(function (item) { return item.text && item.text.length < 140; })
      .map(function (item) {
        return { text: item.text, author: item.author ? item.author.split(',')[0] : 'Unknown' };
      });
  } catch (error) {
    quotePool = [];
  }
}

function showRandomQuote() {
  quoteText.textContent = 'Finding something good…';
  quoteAuthor.textContent = '';

  const pool = quotePool.length ? quotePool : fallbackQuotes;
  const pick = pool[Math.floor(Math.random() * pool.length)];

  setTimeout(function () {
    quoteText.textContent = '“' + pick.text + '”';
    quoteAuthor.textContent = '— ' + (pick.author || 'Unknown');
  }, 250);
}

newQuoteBtn.addEventListener('click', showRandomQuote);
loadQuotePool().then(showRandomQuote);


const weatherPlace = document.getElementById('weatherPlace');
const weatherIcon = document.getElementById('weatherIcon');
const weatherTemp = document.getElementById('weatherTemp');
const weatherCond = document.getElementById('weatherCond');
const weatherDetails = document.getElementById('weatherDetails');

const weatherCodeMap = {
  0: ['Clear sky', '☀️'],
  1: ['Mostly clear', '🌤️'],
  2: ['Partly cloudy', '⛅'],
  3: ['Overcast', '☁️'],
  45: ['Foggy', '🌫️'],
  48: ['Foggy', '🌫️'],
  51: ['Light drizzle', '🌦️'],
  53: ['Drizzle', '🌦️'],
  55: ['Heavy drizzle', '🌧️'],
  61: ['Light rain', '🌧️'],
  63: ['Rain', '🌧️'],
  65: ['Heavy rain', '🌧️'],
  71: ['Light snow', '🌨️'],
  73: ['Snow', '🌨️'],
  75: ['Heavy snow', '🌨️'],
  80: ['Rain showers', '🌦️'],
  81: ['Rain showers', '🌦️'],
  82: ['Violent showers', '⛈️'],
  95: ['Thunderstorm', '⛈️']
};

async function fetchWeather(lat, lon, placeName) {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code';
    const response = await fetch(url);
    if (!response.ok) throw new Error('weather request failed');
    const data = await response.json();
    const current = data.current;
    const conditionEntry = weatherCodeMap[current.weather_code] || ['Conditions unclear', '🌡️'];

    weatherPlace.textContent = placeName;
    weatherTemp.textContent = Math.round(current.temperature_2m) + '°C';
    weatherCond.textContent = conditionEntry[0];
    weatherIcon.textContent = conditionEntry[1];
    weatherDetails.innerHTML =
      '<span>Humidity ' + current.relative_humidity_2m + '%</span>' +
      '<span>Wind ' + Math.round(current.wind_speed_10m) + ' km/h</span>';
  } catch (error) {
    weatherPlace.textContent = 'Weather unavailable';
    weatherCond.textContent = 'Could not load conditions right now';
    weatherTemp.textContent = '--°';
    weatherIcon.textContent = '⚠️';
  }
}

async function reverseGeocodeName(lat, lon) {
  try {
    const response = await fetch('https://geocoding-api.open-meteo.com/v1/reverse?latitude=' + lat + '&longitude=' + lon);
    if (!response.ok) throw new Error('reverse geocode failed');
    const data = await response.json();
    if (data.results && data.results.length) {
      return data.results[0].name;
    }
  } catch (error) {
    return 'Your location';
  }
  return 'Your location';
}

function initWeather() {
  const defaultLat = 28.6139;
  const defaultLon = 77.2090;

  if (!navigator.geolocation) {
    fetchWeather(defaultLat, defaultLon, 'New Delhi');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async function (position) {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const name = await reverseGeocodeName(lat, lon);
      fetchWeather(lat, lon, name);
    },
    function () {
      fetchWeather(defaultLat, defaultLon, 'New Delhi');
    },
    { timeout: 6000 }
  );
}

initWeather();
