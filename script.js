// =========================
// DOM ELEMENTS
// =========================
const menuPage = document.getElementById('menuPage'); 
const howToPage = document.getElementById('howToPage');
const gamePage = document.getElementById('gamePage');
const playBtn = document.getElementById('playBtn');
const howToPlayBtn = document.getElementById('howToPlayBtn');
const backFromHowToBtn = document.getElementById('backFromHowToBtn');
const backBtn = document.getElementById('backBtn');
const startBtn = document.getElementById('startBtn');
const strictBtn = document.getElementById('strictBtn');
const display = document.getElementById('display');
const scoreDisplay = document.getElementById('score');
const highscoreDisplay = document.getElementById('highscore');

// Game buttons
const buttons = {
  green: document.getElementById('green'),
  red: document.getElementById('red'),
  yellow: document.getElementById('yellow'),
  blue: document.getElementById('blue')
};

// =========================
// SOUNDS
// =========================
const sounds = {
  green: new Audio('https://s3.amazonaws.com/freecodecamp/simonSound1.mp3'),
  red: new Audio('https://s3.amazonaws.com/freecodecamp/simonSound2.mp3'),
  yellow: new Audio('https://s3.amazonaws.com/freecodecamp/simonSound3.mp3'),
  blue: new Audio('https://s3.amazonaws.com/freecodecamp/simonSound4.mp3'),
  wrong: new Audio('https://s3.amazonaws.com/freecodecamp/simonSound5.mp3')
};

// =========================
// VARIABLES
// =========================
let sequence = [];
let playerSequence = [];
let score = 0;
let highscore = 0;
let strictMode = false;
let gameStarted = false;
let canClick = false;
let sequencePlaying = false;

// =========================
// EVENT LISTENERS
// =========================
playBtn.addEventListener('click', () => showPage(gamePage));
howToPlayBtn.addEventListener('click', () => showPage(howToPage));
backFromHowToBtn.addEventListener('click', () => showPage(menuPage));
backBtn.addEventListener('click', () => showPage(menuPage));
startBtn.addEventListener('click', startGame);
strictBtn.addEventListener('click', toggleStrictMode);

Object.keys(buttons).forEach(color => {
  buttons[color].addEventListener('click', () => {
    if (!gameStarted || !canClick || sequencePlaying) return;
    playSound(color);
    animateButton(color);
    playerSequence.push(color);
    checkSequence();
  });
});

// =========================
// FUNCTIONS
// =========================
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  page.classList.add('active');
  if (page === gamePage) resetGame();
}

function startGame() {
  if (gameStarted) { resetGame(); return; }
  gameStarted = true;
  sequence = [];
  playerSequence = [];
  score = 0;
  updateScore();
  updateDisplay('READY');
  canClick = false;
  sequencePlaying = false;
  setTimeout(nextRound, 1000);
}

function resetGame() {
  gameStarted = false;
  sequence = [];
  playerSequence = [];
  score = 0;
  canClick = false;
  sequencePlaying = false;
  updateDisplay('--');
  updateScore();
}

function nextRound() {
  score++;
  updateScore();
  playerSequence = [];
  canClick = false;
  const colors = ['green', 'red', 'yellow', 'blue'];
  sequence.push(colors[Math.floor(Math.random() * colors.length)]);
  playSequence();
}

function playSequence() {
  sequencePlaying = true;
  let i = 0;
  updateDisplay('WATCH');
  const interval = setInterval(() => {
    if (i >= sequence.length) {
      clearInterval(interval);
      canClick = true;
      sequencePlaying = false;
      updateDisplay('GO!');
      return;
    } 
    animateButton(sequence[i]);
        playSound(sequence[i]);
    i++;
  }, 800);
}

function checkSequence() {
  const index = playerSequence.length - 1;
  if (playerSequence[index] !== sequence[index]) {
    playSound('wrong');
    updateDisplay('X');
    canClick = false;
    updateHighscore();
    if (strictMode) {
      setTimeout(() => {
        updateDisplay('FAIL');
        setTimeout(startGame, 1000);
      }, 500);
    } else {
      setTimeout(() => {
        updateDisplay('TRY AGAIN');
        setTimeout(() => { playerSequence = []; playSequence(); }, 1000);
      }, 500);
    }
    return;
  }
  if (playerSequence.length === sequence.length) {
    canClick = false;
    if (score === 20) {
      updateHighscore();
      updateDisplay('WIN!');
      setTimeout(resetGame, 3000);
    } else {
      updateDisplay('GOOD!');
      setTimeout(nextRound, 1000);
    }
  }
}

function animateButton(color) {
  buttons[color].classList.add('active-btn');
  setTimeout(() => buttons[color].classList.remove('active-btn'), 300);
}

function playSound(color) {
  try {
    sounds[color].currentTime = 0;
 sounds[color].play().catch(e => console.warn("Audio playback failed:", e));
  } catch (e) { console.warn("Sound error:", e); }
}

function toggleStrictMode() {
  strictMode = !strictMode;
  strictBtn.textContent = `STRICT: ${strictMode ? 'ON' : 'OFF'}`;   
 strictBtn.classList.toggle('active');
}

function updateDisplay(text) { display.textContent = text; }
function updateScore() { scoreDisplay.textContent = score; }
function updateHighscore() {
  if (score > highscore) {
    highscore = score;
    highscoreDisplay.textContent = highscore;
    saveHighscore();
  }
} 
function saveHighscore() { localStorage.setItem('simonHighscore', highscore); }
function loadHighscore() {
  const saved = localStorage.getItem('simonHighscore');
  if (saved) { highscore = parseInt(saved); highscoreDisplay.textContent = highscore; }
}

// =========================
// INIT
// =========================
loadHighscore();
Object.values(sounds).forEach(s => s.load());