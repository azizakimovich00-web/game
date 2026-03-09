/* ════════════════════════════════════════
   🐾 Animal Color Game – game.js
   ════════════════════════════════════════ */

// ── DATA ──────────────────────────────────
const ANIMALS = [
  { emoji: '🦁', name: 'Лев',       correctColor: 'Жёлтый',   colors: ['Жёлтый','Серый','Зелёный','Белый'],      bg: 'linear-gradient(135deg,#e8a020,#c47a00)' },
  { emoji: '🐘', name: 'Слон',      correctColor: 'Серый',    colors: ['Серый','Коричневый','Синий','Розовый'],   bg: 'linear-gradient(135deg,#7f7f9a,#4a4a6a)' },
  { emoji: '🐸', name: 'Лягушка',   correctColor: 'Зелёный',  colors: ['Зелёный','Красный','Фиолетовый','Белый'],bg: 'linear-gradient(135deg,#3dba4e,#1a7a29)' },
  { emoji: '🦜', name: 'Попугай',   correctColor: 'Красный',  colors: ['Красный','Серый','Зелёный','Синий'],      bg: 'linear-gradient(135deg,#e84040,#9a0000)' },
  { emoji: '🐼', name: 'Панда',     correctColor: 'Чёрно-белый', colors: ['Чёрно-белый','Коричневый','Серый','Синий'], bg: 'linear-gradient(135deg,#555,#111)' },
  { emoji: '🦊', name: 'Лиса',     correctColor: 'Оранжевый', colors: ['Оранжевый','Серый','Зелёный','Синий'],   bg: 'linear-gradient(135deg,#e86a10,#b03000)' },
  { emoji: '🐬', name: 'Дельфин',  correctColor: 'Синий',    colors: ['Синий','Красный','Жёлтый','Зелёный'],     bg: 'linear-gradient(135deg,#3080e0,#103080)' },
  { emoji: '🐆', name: 'Гепард',   correctColor: 'Жёлтый',   colors: ['Жёлтый','Зелёный','Синий','Белый'],      bg: 'linear-gradient(135deg,#d4a820,#8a6000)' },
  { emoji: '🐧', name: 'Пингвин',  correctColor: 'Чёрно-белый', colors: ['Чёрно-белый','Серый','Синий','Красный'], bg: 'linear-gradient(135deg,#333,#111)' },
  { emoji: '🦩', name: 'Фламинго', correctColor: 'Розовый',  colors: ['Розовый','Серый','Синий','Зелёный'],     bg: 'linear-gradient(135deg,#e87ab0,#b02070)' },
];

const COLOR_CSS = {
  'Жёлтый':       '#ffd93d',
  'Серый':         '#9e9ea8',
  'Зелёный':       '#6bcb77',
  'Белый':         '#f0f0f0',
  'Коричневый':    '#a0632a',
  'Синий':         '#4ecdc4',
  'Розовый':       '#ff9eb5',
  'Красный':       '#ff6b6b',
  'Фиолетовый':    '#b375e8',
  'Чёрно-белый':   'linear-gradient(135deg,#111 50%,#f0f0f0 50%)',
  'Оранжевый':     '#ff9f3e',
};

const CORRECT_PHRASES = [
  '🎉 Отлично! Правильно!',
  '✨ Супер! Молодец!',
  '🌟 Ура! Верно!',
  '🎊 Замечательно! Правильно!',
  '🏅 Великолепно! Так держать!',
];
const WRONG_PHRASES = [
  '😅 Упс! Попробуй ещё раз!',
  '🙈 Не совсем! Подумай ещё!',
  '💭 Почти! Попробуй ещё!',
  '🤔 Нет! Попробуй снова!',
];

// ── STATE ─────────────────────────────────
let animals = [];          // shuffled copy
let currentIdx = 0;
let score = 0;
let canAnswer = false;
let wrongAttempts = 0;
let totalAnimals = ANIMALS.length;

// ── STARS BG ──────────────────────────────
(function generateStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.cssText = `
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      --dur:${1.5 + Math.random()*2.5}s;
      animation-delay:${Math.random()*3}s;
    `;
    container.appendChild(s);
  }
})();

// ── HELPERS ───────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  el.classList.add('active');
}

function updateScore(val) {
  score = val;
  document.getElementById('score').textContent = score;
  document.getElementById('score2').textContent = score;
}

function updateProgress(idx) {
  const pct = (idx / totalAnimals) * 100;
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-bar2').style.width = pct + '%';
}

function playSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.setValueAtTime(780, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(1040, ctx.currentTime + 0.2);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.setValueAtTime(200, ctx.currentTime + 0.15);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
    }
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.45);
  } catch(e) {}
}

function confetti() {
  const colors = ['#ffd93d','#ff6b6b','#6bcb77','#4ecdc4','#ff9eb5','#b375e8'];
  for (let i = 0; i < 60; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.cssText = `
        left:${10 + Math.random()*80}%;
        top:-20px;
        background:${rand(colors)};
        --dur:${0.8 + Math.random()*1.4}s;
        border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
        width:${8+Math.random()*10}px;
        height:${8+Math.random()*10}px;
        transform:rotate(${Math.random()*360}deg);
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2500);
    }, i * 30);
  }
}

// ── BUILD SELECT GRID ─────────────────────
function buildGrid(doneSet) {
  const grid = document.getElementById('animal-grid');
  grid.innerHTML = '';

  animals.forEach((animal, idx) => {
    const card = document.createElement('div');
    card.className = 'animal-card' + (doneSet.has(idx) ? ' done' : '');
    card.id = `card-${idx}`;
    card.innerHTML = `
      <span class="card-emoji">${animal.emoji}</span>
      <span class="card-name">${animal.name}</span>
      ${doneSet.has(idx) ? '<span class="done-badge">✅</span>' : ''}
    `;
    if (!doneSet.has(idx)) {
      card.addEventListener('click', () => startQuestion(idx));
    }
    grid.appendChild(card);
  });
}

// ── START QUESTION ────────────────────────
let doneSet;

function startQuestion(idx) {
  currentIdx = idx;
  wrongAttempts = 0;
  canAnswer = true;

  const animal = animals[idx];

  // big emoji + name
  document.getElementById('animal-emoji-big').textContent = animal.emoji;
  document.getElementById('animal-name-label').textContent = animal.name;
  document.getElementById('question-text').textContent =
    `Какого цвета ${animal.name}?`;

  // hide feedback
  const fb = document.getElementById('feedback');
  fb.className = 'feedback hidden';
  fb.textContent = '';

  // build color buttons
  const opts = document.getElementById('color-options');
  opts.innerHTML = '';
  const shuffledColors = shuffle(animal.colors);

  shuffledColors.forEach(color => {
    const btn = document.createElement('button');
    btn.className = 'color-btn';

    const cssColor = COLOR_CSS[color] || '#aaa';
    const isGradient = cssColor.startsWith('linear-gradient');

    btn.innerHTML = `
      <span class="swatch" style="background:${cssColor};${isGradient ? 'border:2px solid #fff;' : ''}"></span>
      ${color}
    `;
    btn.style.background = isGradient
      ? 'rgba(255,255,255,0.08)'
      : `${cssColor}44`;
    btn.style.borderColor = isGradient ? 'rgba(255,255,255,0.3)' : `${cssColor}88`;

    btn.addEventListener('click', () => handleAnswer(color, btn, animal));
    opts.appendChild(btn);
  });

  playSound('click');
  showScreen('question-screen');
}

// ── HANDLE ANSWER ─────────────────────────
function handleAnswer(chosen, btn, animal) {
  if (!canAnswer) return;

  const fb = document.getElementById('feedback');
  const isCorrect = chosen === animal.correctColor;

  if (isCorrect) {
    canAnswer = false;
    btn.classList.add('correct');
    fb.textContent = rand(CORRECT_PHRASES);
    fb.className = 'feedback correct-fb';
    playSound('correct');
    confetti();

    // score: more for fewer wrong attempts
    const gained = Math.max(10 - wrongAttempts * 3, 4);
    updateScore(score + gained);

    doneSet.add(currentIdx);

    setTimeout(() => {
      if (doneSet.size >= totalAnimals) {
        showFinish();
      } else {
        updateProgress(doneSet.size);
        buildGrid(doneSet);
        showScreen('select-screen');
        document.getElementById('select-title').textContent = 'Выбери следующее животное!';
      }
    }, 1600);

  } else {
    wrongAttempts++;
    btn.classList.add('wrong');
    fb.textContent = rand(WRONG_PHRASES);
    fb.className = 'feedback wrong-fb';
    playSound('wrong');

    setTimeout(() => {
      btn.classList.remove('wrong');
      fb.className = 'feedback hidden';
    }, 900);
  }
}

// ── FINISH ────────────────────────────────
function showFinish() {
  document.getElementById('final-score-val').textContent = score;

  const stars = score >= 80 ? '⭐⭐⭐⭐⭐'
               : score >= 60 ? '⭐⭐⭐⭐'
               : score >= 40 ? '⭐⭐⭐'
               : score >= 20 ? '⭐⭐'
               : '⭐';
  document.getElementById('stars-earned').textContent = stars;

  confetti();
  setTimeout(confetti, 700);
  showScreen('finish-screen');
}

// ── INIT ──────────────────────────────────
function initGame() {
  animals = shuffle(ANIMALS);
  doneSet = new Set();
  updateScore(0);
  updateProgress(0);
  document.getElementById('select-title').textContent = 'Выбери животное!';
  buildGrid(doneSet);
}

// ── EVENTS ────────────────────────────────
document.getElementById('start-btn').addEventListener('click', () => {
  initGame();
  playSound('click');
  showScreen('select-screen');
});

document.getElementById('play-again-btn').addEventListener('click', () => {
  playSound('click');
  showScreen('intro-screen');
});
