const API = '';

async function generateGame() {
    const prompt = document.getElementById('prompt').value.trim();
    if (!prompt) return alert('Lütfen bir oyun fikri yazın!');

    document.getElementById('start').style.display = 'none';
    document.getElementById('loading').style.display = 'block';
    document.getElementById('game').style.display = 'none';

    startLoadingAnimation();

    try {
        const response = await fetch('/generate', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({prompt})
        });
        const data = await response.json();

        if (data.status === 'done') {
            document.getElementById('game-frame').src = data.game_url;
            document.getElementById('loading').style.display = 'none';
            document.getElementById('game').style.display = 'block';
            loadGameList();
        } else {
            alert('Hata: ' + (data.error || 'Bilinmeyen hata'));
            document.getElementById('loading').style.display = 'none';
            document.getElementById('start').style.display = 'block';
        }
    } catch(e) {
        alert('Bağlantı hatası: ' + e.message);
        document.getElementById('loading').style.display = 'none';
        document.getElementById('start').style.display = 'block';
    }
}

function startLoadingAnimation() {
    const steps = [
        '⚡ Main Agent analyzing task...',
        '🤖 Subagent 1: Designing game mechanics...',
        '🎨 Subagent 2: Determining visual style...',
        '📖 Subagent 3: Writing story...',
        '🔗 Merging brief...',
        '⚙️ Hermes Agent generating game...',
        '✅ Almost ready...'
    ];
    let i = 0;
    const el = document.getElementById('loading-step');
    if (el) el.textContent = steps[0];
    const interval = setInterval(() => {
        i++;
        if (i < steps.length && el) el.textContent = steps[i];
        else clearInterval(interval);
    }, 15000);
}

async function loadGameList() {
    try {
        const res = await fetch('/games');
        const {games} = await res.json();
        const list = document.getElementById('game-list');
        if (!list) return;
        list.innerHTML = games.length ? games.map(g =>
            `<div class="game-item" onclick="playGame('${g.url}')" style="padding:8px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.1);">🎮 ${g.name}</div>`
        ).join('') : '<div style="color:#4b5563;padding:8px;">Henüz oyun yok</div>';
    } catch(e) {}
}

function playGame(url) {
    document.getElementById('game-frame').src = url;
    document.getElementById('game').style.display = 'block';
    document.getElementById('start').style.display = 'none';
}

function fullscreen() {
    const frame = document.getElementById('game-frame');
    if (frame) frame.requestFullscreen();
}

function newGame() {
    document.getElementById('game').style.display = 'none';
    document.getElementById('loading').style.display = 'none';
    document.getElementById('start').style.display = 'block';
    document.getElementById('prompt').value = '';
}

// Chip tıklama
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', function() {
            const prompts = {
                '🚀 Space Shooter': 'Space shooter game with animated starfield, neon graphics, 3 enemy types, explosions, power-ups, lives system',
                '🐍 Snake': 'Classic snake game with neon style, smooth movement, growing snake, food particles, high score',
                '🏰 Tower Defense': 'Tower defense game with multiple tower types, enemy waves, gold system, upgrade mechanics',
                '🧩 Memory Game': 'Memory card matching game with beautiful animations, timer, score, difficulty levels',
                '⚔️ RPG Adventure': 'Text-based RPG adventure with combat system, inventory, multiple locations, story choices',
                '🏓 Ping Pong': 'Ping pong game with AI opponent, increasing speed, score system, effects',
                '🌊 Endless Runner': 'Endless runner with parallax background, obstacles, score, power-ups',
                '🎯 Sniper Game': 'Sniper shooting game with moving targets, wind effect, ammo system, score'
            };
            const text = this.textContent.trim();
            document.getElementById('prompt').value = prompts[text] || text;
        });
    });
    loadGameList();
});
