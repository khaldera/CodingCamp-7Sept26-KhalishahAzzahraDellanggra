/* =============================================
   LIFE DASHBOARD — Script
   ============================================= */

// ── 1. Clock & Greeting ──────────────────────
function updateClock() {
  const now    = new Date();
  const timeStr = now.toLocaleTimeString('id-ID');
  const opts    = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateStr = now.toLocaleDateString('id-ID', opts);

  document.getElementById('clock').textContent    = timeStr;
  document.getElementById('date-str').textContent = dateStr;

  const h = now.getHours();
  let greeting = 'Selamat Pagi 🌅';
  if (h >= 12 && h < 15) greeting = 'Selamat Siang ☀️';
  else if (h >= 15 && h < 18) greeting = 'Selamat Sore 🌤';
  else if (h >= 18 || h < 4)  greeting = 'Selamat Malam 🌙';

  const savedName = localStorage.getItem('dashboard_username') || '';
  document.getElementById('greeting-text').textContent =
    savedName ? `${greeting}, ${savedName}!` : greeting;
}

setInterval(updateClock, 1000);
updateClock();

const nameInput = document.getElementById('user-name-input');
nameInput.value = localStorage.getItem('dashboard_username') || '';
nameInput.addEventListener('input', (e) => {
  localStorage.setItem('dashboard_username', e.target.value.trim());
  updateClock();
});

// ── 2. Daily Focus ───────────────────────────
const focusInput = document.getElementById('daily-focus-input');
focusInput.value = localStorage.getItem('dashboard_daily_focus') || '';
focusInput.addEventListener('input', (e) => {
  localStorage.setItem('dashboard_daily_focus', e.target.value);
});

// ── 3. Mood Tracker ──────────────────────────
const savedMood = localStorage.getItem('dashboard_mood') || '';
document.querySelectorAll('.mood-btn').forEach(btn => {
  if (btn.dataset.mood === savedMood) btn.classList.add('selected');
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    localStorage.setItem('dashboard_mood', btn.dataset.mood);
  });
});

// ── 4. Focus Timer (Pomodoro) ────────────────
const DURATIONS = { focus: 25 * 60, break: 5 * 60 };
const RING_CIRCUMFERENCE = 553; // 2π × 88

let currentMode = 'focus';
let totalTime   = DURATIONS.focus;
let timeLeft    = DURATIONS.focus;
let timerId     = null;
let sessionCount = parseInt(localStorage.getItem('dashboard_sessions') || '0');

const ringProgress   = document.getElementById('ring-progress');
const timerDisplay   = document.getElementById('timer-display');
const timerModeLabel = document.getElementById('timer-mode-label');
const sessionCountEl = document.getElementById('session-count');

sessionCountEl.textContent = sessionCount;

function updateTimerDisplay() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  timerDisplay.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

  // Update ring: dashoffset goes from 0 (full) to circumference (empty)
  const fraction = timeLeft / totalTime;
  const offset   = RING_CIRCUMFERENCE * (1 - fraction);
  ringProgress.style.strokeDashoffset = offset;
}

function setMode(mode) {
  clearInterval(timerId);
  timerId     = null;
  currentMode = mode;
  totalTime   = DURATIONS[mode];
  timeLeft    = DURATIONS[mode];

  timerModeLabel.textContent = mode === 'focus' ? 'Focus' : 'Break';

  document.getElementById('btn-mode-focus').classList.toggle('active', mode === 'focus');
  document.getElementById('btn-mode-break').classList.toggle('active', mode === 'break');

  updateTimerDisplay();
}

document.getElementById('btn-mode-focus').addEventListener('click', () => setMode('focus'));
document.getElementById('btn-mode-break').addEventListener('click', () => setMode('break'));

document.getElementById('btn-start').addEventListener('click', () => {
  if (timerId) return;
  timerId = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerId);
      timerId = null;

      if (currentMode === 'focus') {
        sessionCount++;
        localStorage.setItem('dashboard_sessions', sessionCount);
        sessionCountEl.textContent = sessionCount;
        // Brief visual pulse on the ring
        ringProgress.style.stroke = '#8FB896';
        setTimeout(() => { ringProgress.style.stroke = ''; }, 600);
        const want = confirm('🍅 Sesi fokus selesai! Ambil istirahat 5 menit?');
        if (want) setMode('break');
        else      setMode('focus');
      } else {
        alert('☀️ Waktu istirahat selesai! Yuk fokus lagi!');
        setMode('focus');
      }
    }
  }, 1000);
});

document.getElementById('btn-stop').addEventListener('click', () => {
  clearInterval(timerId);
  timerId = null;
});

document.getElementById('btn-reset').addEventListener('click', () => {
  clearInterval(timerId);
  timerId   = null;
  timeLeft  = totalTime;
  updateTimerDisplay();
});

updateTimerDisplay();

// ── 5. To-Do List ────────────────────────────
const CATEGORIES = ['Personal', 'Kuliah', 'WRI', 'UI/UX'];

let todos = JSON.parse(localStorage.getItem('dashboard_todos')) || [];
let activeFilter = 'all';

function saveTodos() {
  localStorage.setItem('dashboard_todos', JSON.stringify(todos));
}

function getCatClass(cat) {
  if (!cat) return 'cat-default';
  const map = { 'Kuliah': 'cat-Kuliah', 'WRI': 'cat-WRI', 'Personal': 'cat-Personal', 'UI/UX': 'cat-UIUX' };
  return map[cat] || 'cat-default';
}

function renderTodos() {
  const list = document.getElementById('todo-list');
  list.innerHTML = '';

  const visible = activeFilter === 'all'
    ? todos
    : todos.filter(t => t.category === activeFilter);

  visible.forEach((todo) => {
    const realIndex = todos.indexOf(todo);

    const li = document.createElement('li');
    if (todo.completed) li.classList.add('done');

    // Checkbox
    const check = document.createElement('div');
    check.className = `todo-check ${todo.completed ? 'checked' : ''}`;
    check.textContent = todo.completed ? '✓' : '';
    check.addEventListener('click', () => {
      todos[realIndex].completed = !todos[realIndex].completed;
      saveTodos();
      renderTodos();
    });

    // Text
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;
    span.addEventListener('click', () => {
      todos[realIndex].completed = !todos[realIndex].completed;
      saveTodos();
      renderTodos();
    });

    // Category tag
    const tag = document.createElement('span');
    tag.className = `cat-tag ${getCatClass(todo.category)}`;
    tag.textContent = todo.category || 'Personal';

    // Delete
    const del = document.createElement('button');
    del.className  = 'del-btn';
    del.textContent = '✕';
    del.title      = 'Hapus tugas';
    del.addEventListener('click', () => {
      todos.splice(realIndex, 1);
      saveTodos();
      renderTodos();
    });

    li.appendChild(check);
    li.appendChild(span);
    li.appendChild(tag);
    li.appendChild(del);
    list.appendChild(li);
  });

  // Update badge count
  const done  = todos.filter(t => t.completed).length;
  const total = todos.length;
  document.getElementById('todo-count-badge').textContent =
    total ? `${done}/${total} selesai` : '0 tugas';
}

document.getElementById('todo-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  const text  = input.value.trim();

  // Kategori otomatis dari filter aktif; fallback ke "Personal" jika filter "Semua"
  const cat = (activeFilter === 'all') ? 'Personal' : activeFilter;

  if (!text) return;

  const isDuplicate = todos.some(t => t.text.toLowerCase() === text.toLowerCase());
  if (isDuplicate) {
    input.style.borderColor = '#c0392b';
    setTimeout(() => { input.style.borderColor = ''; }, 1200);
    return;
  }

  todos.push({ text, category: cat, completed: false });
  input.value = '';
  saveTodos();
  renderTodos();

  // Animate the button briefly
  const btn = e.target.querySelector('button[type="submit"]');
  btn.textContent = '✓ Ditambahkan!';
  setTimeout(() => { btn.textContent = '+ Tambah Tugas'; }, 900);
});

// Category filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderTodos();
  });
});

renderTodos();

// ── 6. Dark / Light Mode ─────────────────────
const btnTheme    = document.getElementById('btn-theme');
const savedTheme  = localStorage.getItem('dashboard_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
btnTheme.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

btnTheme.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('dashboard_theme', next);
  btnTheme.textContent = next === 'dark' ? '☀️' : '🌙';
});
