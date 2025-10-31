// Game state
let flippedCards = [];
let matched = 0;
let startTime;
let timerInterval;
let isMuted = false;
const board = document.getElementById("board");
const timerDisplay = document.getElementById("time");
const bgm = document.getElementById("bgm");
const flipSound = document.getElementById("flip-sound");
const matchSound = document.getElementById("match-sound");
const winSound = document.getElementById("win-sound");

// Cat images from placeholder service
const images = [
  "miaw1.jpg", "miaw2.jpg", "miaw3.jpg", "miaw4.jpg",
  "miaw5.jpg", "miaw6.jpg", "miaw7.jpg", "miaw8.jpg"
];

let deck = [...images, ...images];

// DOM elements
const muteBtn = document.getElementById("mute-btn");
const restartBtn = document.getElementById("restart-btn");
const quitBtn = document.getElementById("quit-btn");
const playAgainBtn = document.getElementById("play-again-btn");

// Initialize game
function init() {
  // Event listeners
  muteBtn.addEventListener("click", toggleMute);
  restartBtn.addEventListener("click", restartGame);
  quitBtn.addEventListener("click", quitToMenu);
  playAgainBtn.addEventListener("click", restartGame);
  
  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === 'r' || e.key === 'R') restartGame();
    if (e.key === 'q' || e.key === 'Q') quitToMenu();
    if (e.key === 'm' || e.key === 'M') toggleMute();
  });
}

// Game functions
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function createBoard() {
  shuffle(deck);
  board.innerHTML = '';
  matched = 0;
  flippedCards = [];
  
  deck.forEach((img, i) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.image = img;
    card.innerHTML = `
      <div class="card-inner front"></div>
      <div class="card-inner back" style="background-image: url('${img}')"></div>
    `;
    card.addEventListener("click", () => flipCard(card));
    board.appendChild(card);
  });
}

function flipCard(card) {
  if (flippedCards.length < 2 && !card.classList.contains("flip") && !card.classList.contains("matched")) {
    card.classList.add("flip");
    flippedCards.push(card);
    playSound(flipSound);
    
    if (flippedCards.length === 2) {
      setTimeout(checkMatch, 800);
    }
  }
}

function checkMatch() {
  const [first, second] = flippedCards;
  
  if (first.dataset.image === second.dataset.image) {
    first.classList.add("matched");
    second.classList.add("matched");
    matched++;
    playSound(matchSound);
    
    if (matched === 8) {
      clearInterval(timerInterval);
      setTimeout(showVictory, 500);
    }
  } else {
    setTimeout(() => {
      first.classList.remove("flip");
      second.classList.remove("flip");
    }, 500);
  }
  
  flippedCards = [];
}

function startTimer() {
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    timerDisplay.textContent = elapsed;
  }, 1000);
}

function startGame() {
  const name = document.getElementById("username").value.trim();
  if (!name) {
    alert("Please enter your name 😾");
    return;
  }
  
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");
  document.getElementById("greet").textContent = `Hello, ${name}!`;
  
  setTimeout(() => {
    document.getElementById("greet").textContent = "Meowmory Game!";
    bgm.play();
    createBoard();
    startTimer();
  }, 1500);
}

function showVictory() {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const result = document.getElementById("result");
  const resultText = document.getElementById("result-text");
  
  resultText.textContent = `GACOOORRRRR! lu menang game ini dengan ${elapsed} detik anjay 🎉`;
  result.classList.remove("hidden");
  playSound(winSound);
  createConfetti();
}

function restartGame() {
  document.getElementById("result").classList.add("hidden");
  clearInterval(timerInterval);
  createBoard();
  startTimer();
}

function quitToMenu() {
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("result").classList.add("hidden");
  clearInterval(timerInterval);
  bgm.pause();
  bgm.currentTime = 0;
}

function toggleMute() {
  isMuted = !isMuted;
  bgm.muted = isMuted;
  flipSound.muted = isMuted;
  matchSound.muted = isMuted;
  winSound.muted = isMuted;
  
  const icon = muteBtn.querySelector("i");
  icon.className = isMuted ? "fas fa-volume-mute" : "fas fa-volume-up";
  muteBtn.title = isMuted ? "Unmute sound" : "Mute sound";
}

function playSound(sound) {
  if (isMuted) return;
  sound.currentTime = 0;
  sound.play();
}

function createConfetti() {
  const colors = ['#d4af37', '#e6c567', '#f8f4e9', '#ffffff'];
  const container = document.body;
  
  for (let i = 0; i < 150; i++) {
    const confetti = document.createElement("div");
    confetti.classList.add("confetti");
    
    // Random properties
    const size = Math.random() * 10 + 5;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const duration = Math.random() * 3 + 2;
    const delay = Math.random() * 2;
    
    confetti.style.width = `${size}px`;
    confetti.style.height = `${size}px`;
    confetti.style.backgroundColor = color;
    confetti.style.left = `${left}%`;
    confetti.style.animation = `confetti-fall ${duration}s ease-in ${delay}s forwards`;
    
    container.appendChild(confetti);
    
    // Remove after animation
    setTimeout(() => {
      confetti.remove();
    }, (duration + delay) * 1000);
  }
}

// Initialize the game when loaded
window.onload = init;