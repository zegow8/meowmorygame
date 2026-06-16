// ============================================================
//  MEOWMORY GAME — 4x4 Memory Card (Match Tetap Keliatan!)
// ============================================================

// -------- CONSTANTS --------
const GRID_SIZE = 4;
const TOTAL_PAIRS = 8;
const CARD_SIZE = 80;
const GAP = 12;
const TIME_LIMIT = 60;

// -------- ASSET GAMBAR (8 FILE) --------
const CAT_IMAGES = [
    'miaw1.jpg',
    'miaw2.jpg',
    'miaw3.jpg',
    'miaw4.jpg',
    'miaw5.jpg',
    'miaw6.jpg',
    'miaw7.jpg',
    'miaw8.jpg'
];

// -------- DOM REFS --------
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const nameScreen = document.getElementById('nameScreen');
const nameInput = document.getElementById('nameInput');
const nameHint = document.getElementById('nameHint');

const gameoverScreen = document.getElementById('gameoverScreen');
const winScreen = document.getElementById('winScreen');
const winPlayerName = document.getElementById('winPlayerName');
const winStats = document.getElementById('winStats');

const movesDisplay = document.getElementById('movesDisplay');
const matchesDisplay = document.getElementById('matchesDisplay');
const timerDisplay = document.getElementById('timerDisplay');

// -------- GAME STATE --------
let playerName = '';
let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matches = 0;
let timer = 0;
let timerInterval = null;
let gameRunning = false;
let gameOver = false;
let loadedImages = [];

// -------- LOAD GAMBAR --------
function loadImages() {
    return new Promise((resolve) => {
        let loaded = 0;
        loadedImages = [];
        
        CAT_IMAGES.forEach((src, index) => {
            const img = new Image();
            img.src = src;
            img.onload = () => {
                loadedImages[index] = img;
                loaded++;
                if (loaded === CAT_IMAGES.length) {
                    resolve();
                }
            };
            img.onerror = () => {
                loadedImages[index] = null;
                loaded++;
                if (loaded === CAT_IMAGES.length) {
                    resolve();
                }
            };
        });
    });
}

// -------- INIT --------
async function initGame() {
    await loadImages();
    
    cards = [];
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    matches = 0;
    timer = 0;
    gameOver = false;
    gameRunning = true;
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    const deck = [...loadedImages, ...loadedImages];
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        cards.push({
            image: deck[i],
            flipped: false,
            matched: false,
            index: i
        });
    }
    
    updateUI();
    drawGame();
    
    timerInterval = setInterval(() => {
        timer++;
        timerDisplay.textContent = `⏱️ ${timer}s`;
        if (timer >= TIME_LIMIT) {
            gameOver = true;
            gameRunning = false;
            clearInterval(timerInterval);
            timerInterval = null;
            showGameOver();
        }
    }, 1000);
}

// -------- DRAWING --------
function drawGame() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    
    ctx.fillStyle = '#800000';
    ctx.fillRect(0, 0, w, h);
    
    const totalGap = GAP * (GRID_SIZE + 1);
    const cardSize = (w - totalGap) / GRID_SIZE;
    
    for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const row = Math.floor(i / GRID_SIZE);
        const col = i % GRID_SIZE;
        const x = GAP + col * (cardSize + GAP);
        const y = GAP + row * (cardSize + GAP);
        
        if (card.matched) {
            // ===== MATCHED - TETAP KELIATAN GAMBAR! =====
            ctx.shadowColor = 'rgba(255,215,0,0.3)';
            ctx.shadowBlur = 15;
            
            // Background putih dengan glow
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            roundRect(ctx, x, y, cardSize, cardSize, 12);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            // Border gold glow
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 3;
            ctx.beginPath();
            roundRect(ctx, x, y, cardSize, cardSize, 12);
            ctx.stroke();
            
            // Gambar kucing (TETAP KELIATAN!)
            if (card.image && card.image.complete) {
                try {
                    ctx.save();
                    ctx.beginPath();
                    roundRect(ctx, x + 4, y + 4, cardSize - 8, cardSize - 8, 8);
                    ctx.clip();
                    ctx.drawImage(card.image, x + 4, y + 4, cardSize - 8, cardSize - 8);
                    ctx.restore();
                } catch (e) {
                    ctx.fillStyle = '#800000';
                    ctx.font = `${cardSize * 0.5}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('🐱', x + cardSize / 2, y + cardSize / 2);
                }
            } else {
                ctx.fillStyle = '#800000';
                ctx.font = `${cardSize * 0.5}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('🐱', x + cardSize / 2, y + cardSize / 2);
            }
            
            // Checkmark kecil di pojok
            ctx.fillStyle = 'rgba(255,215,0,0.5)';
            ctx.font = `${cardSize * 0.15}px Arial`;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillText('✓', x + cardSize - 6, y + cardSize - 4);
            
            ctx.shadowBlur = 0;
            continue;
        }
        
        if (card.flipped) {
            // Kartu terbuka (belum match)
            ctx.shadowColor = 'rgba(0,0,0,0.3)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 4;
            
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            roundRect(ctx, x, y, cardSize, cardSize, 12);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            ctx.strokeStyle = '#800000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            roundRect(ctx, x, y, cardSize, cardSize, 12);
            ctx.stroke();
            
            if (card.image && card.image.complete) {
                try {
                    ctx.save();
                    ctx.beginPath();
                    roundRect(ctx, x + 4, y + 4, cardSize - 8, cardSize - 8, 8);
                    ctx.clip();
                    ctx.drawImage(card.image, x + 4, y + 4, cardSize - 8, cardSize - 8);
                    ctx.restore();
                } catch (e) {
                    ctx.fillStyle = '#800000';
                    ctx.font = `${cardSize * 0.5}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('🐱', x + cardSize / 2, y + cardSize / 2);
                }
            } else {
                ctx.fillStyle = '#800000';
                ctx.font = `${cardSize * 0.5}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('🐱', x + cardSize / 2, y + cardSize / 2);
            }
        } else {
            // Kartu tertutup
            ctx.shadowColor = 'rgba(0,0,0,0.3)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 4;
            
            const grad = ctx.createLinearGradient(x, y, x + cardSize, y + cardSize);
            grad.addColorStop(0, '#a00000');
            grad.addColorStop(1, '#800000');
            ctx.fillStyle = grad;
            ctx.beginPath();
            roundRect(ctx, x, y, cardSize, cardSize, 12);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            ctx.strokeStyle = 'rgba(255,215,0,0.2)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            roundRect(ctx, x, y, cardSize, cardSize, 12);
            ctx.stroke();
            
            ctx.fillStyle = 'rgba(255,215,0,0.15)';
            ctx.font = `${cardSize * 0.5}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('?', x + cardSize / 2, y + cardSize / 2 + 2);
            
            ctx.fillStyle = 'rgba(255,215,0,0.08)';
            ctx.font = `${cardSize * 0.2}px Arial`;
            ctx.fillText('🐱', x + cardSize - 16, y + 16);
        }
        
        ctx.shadowBlur = 0;
    }
}

// -------- ROUND RECT --------
function roundRect(ctx, x, y, w, h, r) {
    if (r > w/2) r = w/2;
    if (r > h/2) r = h/2;
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// -------- CARD CLICK --------
function handleCardClick(clientX, clientY) {
    if (!gameRunning || gameOver || lockBoard) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    
    const w = canvas.width;
    const totalGap = GAP * (GRID_SIZE + 1);
    const cardSize = (w - totalGap) / GRID_SIZE;
    
    for (let i = 0; i < cards.length; i++) {
        const row = Math.floor(i / GRID_SIZE);
        const col = i % GRID_SIZE;
        const cx = GAP + col * (cardSize + GAP);
        const cy = GAP + row * (cardSize + GAP);
        
        if (x >= cx && x <= cx + cardSize && 
            y >= cy && y <= cy + cardSize) {
            
            const card = cards[i];
            if (card.flipped || card.matched) return;
            
            card.flipped = true;
            
            if (!firstCard) {
                firstCard = card;
                firstCard.index = i;
                drawGame();
                return;
            }
            
            secondCard = card;
            secondCard.index = i;
            moves++;
            lockBoard = true;
            drawGame();
            updateUI();
            
            checkMatch();
            return;
        }
    }
}

// -------- CHECK MATCH --------
function checkMatch() {
    const match = firstCard.image === secondCard.image;
    
    setTimeout(() => {
        if (match) {
            firstCard.matched = true;
            secondCard.matched = true;
            matches++;
            updateUI();
            
            firstCard = null;
            secondCard = null;
            lockBoard = false;
            drawGame();
            
            if (matches === TOTAL_PAIRS) {
                gameRunning = false;
                clearInterval(timerInterval);
                timerInterval = null;
                showWin();
            }
        } else {
            firstCard.flipped = false;
            secondCard.flipped = false;
            firstCard = null;
            secondCard = null;
            lockBoard = false;
            drawGame();
        }
    }, 600);
}

// -------- UPDATE UI --------
function updateUI() {
    movesDisplay.textContent = `🔢 ${moves}`;
    matchesDisplay.textContent = `✅ ${matches}/${TOTAL_PAIRS}`;
    timerDisplay.textContent = `⏱️ ${timer}s`;
}

// -------- GAME OVER --------
function showGameOver() {
    gameoverScreen.classList.add('active');
}

// -------- WIN --------
function showWin() {
    winPlayerName.textContent = playerName || 'Player';
    winStats.textContent = `Moves: ${moves} | Time: ${timer}s`;
    winScreen.classList.add('active');
}

// -------- OVERLAY --------
function showOverlay(id) {
    document.querySelectorAll('.overlay').forEach(el => el.classList.remove('active'));
    if (id) document.getElementById(id).classList.add('active');
}

function hideAllOverlays() {
    document.querySelectorAll('.overlay').forEach(el => el.classList.remove('active'));
}

// -------- NAME INPUT --------
nameInput.addEventListener('input', () => {
    nameHint.textContent = nameInput.value.trim() ? 'Tekan ENTER buat mulai' : 'Ketik nama...';
    nameHint.classList.toggle('active', !!nameInput.value.trim());
});

nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && nameInput.value.trim()) {
        playerName = nameInput.value.trim();
        nameScreen.classList.remove('active');
        initGame();
    }
});

// -------- CANVAS CLICK --------
canvas.addEventListener('click', (e) => {
    handleCardClick(e.clientX, e.clientY);
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleCardClick(touch.clientX, touch.clientY);
});

// -------- BUTTONS --------
document.querySelector('.restart-btn').addEventListener('click', () => {
    gameoverScreen.classList.remove('active');
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    initGame();
});

document.querySelector('.quit-btn').addEventListener('click', () => {
    gameoverScreen.classList.remove('active');
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    showOverlay('nameScreen');
    nameInput.value = '';
    nameInput.focus();
});

document.querySelector('.win-restart').addEventListener('click', () => {
    winScreen.classList.remove('active');
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    initGame();
});

document.querySelector('.win-quit').addEventListener('click', () => {
    winScreen.classList.remove('active');
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    showOverlay('nameScreen');
    nameInput.value = '';
    nameInput.focus();
});

// -------- INIT --------
window.addEventListener('load', () => {
    showOverlay('nameScreen');
    nameInput.focus();
    drawGame();
});

console.log('🐱 MEOWMORY READY!');