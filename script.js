/* ============================================
   HAPPY BIRTHDAY VINDI - INTERACTIVE SCRIPT
   ============================================ */

/* ---- Happy Birthday Melody (Web Audio API) ---- */
let audioCtx = null;
let melodyTimeout = null;
let isMuted = false;
let isPlaying = false;

// Note frequencies (Hz)
const NOTES = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
    G5: 783.99, A5: 880.00,
};

// Happy Birthday melody: [note, duration_in_beats]
const HAPPY_BIRTHDAY = [
    ['G4', 0.75], ['G4', 0.25], ['A4', 1],   ['G4', 1],   ['C5', 1],   ['B4', 2],
    ['G4', 0.75], ['G4', 0.25], ['A4', 1],   ['G4', 1],   ['D5', 1],   ['C5', 2],
    ['G4', 0.75], ['G4', 0.25], ['G5', 1],   ['E5', 1],   ['C5', 1],   ['B4', 1],  ['A4', 2],
    ['F5', 0.75], ['F5', 0.25], ['E5', 1],   ['C5', 1],   ['D5', 1],   ['C5', 3],
];

const BPM = 88;
const BEAT = 60 / BPM; // seconds per beat

function playNote(freq, startTime, duration, gainNode) {
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Envelope: attack → sustain → release
    noteGain.gain.setValueAtTime(0, startTime);
    noteGain.gain.linearRampToValueAtTime(0.5, startTime + 0.03);
    noteGain.gain.setValueAtTime(0.45, startTime + duration * 0.7);
    noteGain.gain.linearRampToValueAtTime(0, startTime + duration * 0.95);

    osc.connect(noteGain);
    noteGain.connect(gainNode);

    osc.start(startTime);
    osc.stop(startTime + duration);
}

function playMelody() {
    if (isMuted || !audioCtx) return;

    const masterGain = audioCtx.createGain();
    // Add a bit of reverb-like warmth with a slight delay
    const compressor = audioCtx.createDynamicsCompressor();
    masterGain.gain.setValueAtTime(0.7, audioCtx.currentTime);
    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);

    let time = audioCtx.currentTime + 0.1;
    let totalDuration = 0;

    HAPPY_BIRTHDAY.forEach(([noteName, beats]) => {
        const dur = beats * BEAT;
        playNote(NOTES[noteName], time, dur, masterGain);
        time += dur;
        totalDuration += dur;
    });

    // Loop: re-schedule for when melody ends
    melodyTimeout = setTimeout(() => {
        if (!isMuted) playMelody();
    }, (totalDuration + 0.5) * 1000);
}

function startMusic() {
    if (isPlaying) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    isPlaying = true;
    playMelody();
    createMuteButton();
}

function toggleMute() {
    isMuted = !isMuted;
    const btn = document.getElementById('muteBtn');
    if (isMuted) {
        clearTimeout(melodyTimeout);
        btn.textContent = '🔇';
        btn.title = 'Putar Musik';
    } else {
        btn.textContent = '🔊';
        btn.title = 'Matikan Musik';
        playMelody();
    }
}

function createMuteButton() {
    const btn = document.createElement('button');
    btn.id = 'muteBtn';
    btn.textContent = '🔊';
    btn.title = 'Matikan Musik';
    btn.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 52px;
        height: 52px;
        border-radius: 50%;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        background: rgba(255,255,255,0.12);
        backdrop-filter: blur(10px);
        box-shadow: 0 0 20px rgba(247,37,133,0.5), inset 0 0 0 1.5px rgba(255,255,255,0.2);
        z-index: 9999;
        transition: transform 0.2s, box-shadow 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: mutePopIn 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards;
    `;
    btn.addEventListener('click', toggleMute);
    btn.addEventListener('mouseover', () => btn.style.transform = 'scale(1.15)');
    btn.addEventListener('mouseout',  () => btn.style.transform = 'scale(1)');

    // Inject keyframe
    const style = document.createElement('style');
    style.textContent = `@keyframes mutePopIn { from { transform:scale(0); opacity:0; } to { transform:scale(1); opacity:1; } }`;
    document.head.appendChild(style);
    document.body.appendChild(btn);
}

const BALLOON_COLORS = [
    '#f72585','#7209b7','#4cc9f0','#ffd60a',
    '#ff9f1c','#ff4d6d','#80b918','#e63946',
    '#f4a261','#a8dadc'
];

const MUSIC_NOTES = ['♪','♫','♬','🎵','🎶'];
const STAR_EMOJIS  = ['⭐','🌟','✨','💫','🌠'];

/* ---- Particle Canvas ---- */
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
});

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x    = Math.random() * canvas.width;
        this.y    = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedY = -Math.random() * 0.5 - 0.1;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.opacity= Math.random();
        this.color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    }
    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.opacity -= 0.003;
        if (this.opacity <= 0 || this.y < 0) this.reset();
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

const particles = Array.from({ length: 120 }, () => new Particle());

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
}
animateParticles();

/* ---- Floating Balloons ---- */
const balloonsContainer = document.getElementById('balloons');

function createBalloon() {
    const b = document.createElement('div');
    b.classList.add('balloon');
    const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    b.style.background = `radial-gradient(circle at 35% 35%, ${lighten(color, 40)}, ${color})`;
    b.style.left = Math.random() * 100 + 'vw';
    const duration = 8 + Math.random() * 10;
    b.style.animationDuration = duration + 's';
    b.style.animationDelay = (Math.random() * 8) + 's';
    b.style.width  = (45 + Math.random() * 30) + 'px';
    b.style.height = (b.offsetWidth * 1.2 || 60) + 'px';
    balloonsContainer.appendChild(b);
    b.addEventListener('animationend', () => { b.remove(); createBalloon(); });
}

function lighten(hex, amount) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return hex;
    return `rgb(${Math.min(255, parseInt(result[1], 16) + amount)}, ${Math.min(255, parseInt(result[2], 16) + amount)}, ${Math.min(255, parseInt(result[3], 16) + amount)})`;
}

// Create 12 initial balloons staggered
for (let i = 0; i < 12; i++) {
    setTimeout(createBalloon, i * 600);
}

/* ---- Floating Music Notes ---- */
const notesContainer = document.getElementById('musicNotes');

function spawnNote() {
    const n = document.createElement('div');
    n.classList.add('music-note');
    n.textContent = MUSIC_NOTES[Math.floor(Math.random() * MUSIC_NOTES.length)];
    n.style.left  = Math.random() * 90 + 'vw';
    n.style.bottom = '0';
    n.style.color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    n.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
    n.style.animationDuration = (3 + Math.random() * 3) + 's';
    n.style.animationDelay   = (Math.random() * 2) + 's';
    notesContainer.appendChild(n);
    n.addEventListener('animationend', () => n.remove());
}

setInterval(spawnNote, 1200);

/* ---- Stars Burst ---- */
function createStarsBurst() {
    const container = document.getElementById('starsBurst');
    const count = 30;
    for (let i = 0; i < count; i++) {
        const s = document.createElement('div');
        s.classList.add('star-particle');
        s.textContent = STAR_EMOJIS[Math.floor(Math.random() * STAR_EMOJIS.length)];
        const angle    = (i / count) * 360;
        const distance = 100 + Math.random() * 200;
        const rad      = angle * (Math.PI / 180);
        const tx = Math.cos(rad) * distance;
        const ty = Math.sin(rad) * distance;
        s.style.setProperty('--tx', `${tx}px`);
        s.style.setProperty('--ty', `${ty}px`);
        s.style.top  = '50%';
        s.style.left = '50%';
        s.style.animationDelay = (Math.random() * 0.5) + 's';
        s.style.fontSize = (1 + Math.random()) + 'rem';
        container.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
    }
}

/* ---- Gift Box Click ---- */
const mainScreen       = document.getElementById('mainScreen');
const celebrationScreen= document.getElementById('celebrationScreen');
const giftBox          = document.getElementById('giftBox');
const contentWrapper   = document.querySelector('.content-wrapper');

giftBox.addEventListener('click', openGift);

function openGift() {
    giftBox.removeEventListener('click', openGift);
    giftBox.classList.add('opening');

    // Big confetti burst immediately
    launchConfetti();

    setTimeout(() => {
        // Fade out main screen
        mainScreen.style.transition = 'opacity 0.7s ease';
        mainScreen.style.opacity = '0';
        setTimeout(() => {
            mainScreen.style.display = 'none';
            // Show celebration screen
            celebrationScreen.style.display = 'flex';
            contentWrapper.style.animationPlayState = 'running';
            createStarsBurst();
            // Keep confetti going
            launchRainbow();
            // 🎵 Start Happy Birthday music!
            startMusic();
        }, 700);
    }, 800);
}

/* ---- Confetti Functions ---- */
function launchConfetti() {
    confetti({
        particleCount: 200,
        spread: 200,
        origin: { x: 0.5, y: 0.6 },
        colors: ['#f72585','#7209b7','#4cc9f0','#ffd60a','#ff9f1c'],
        startVelocity: 45,
        scalar: 1.2,
        ticks: 100
    });
}

function launchRainbow() {
    const end = Date.now() + 5000;
    const colors = ['#f72585','#7209b7','#4cc9f0','#ffd60a','#ff9f1c','#2ecc71'];

    (function frame() {
        if (Date.now() >= end) return;

        confetti({ particleCount: 5, angle: 60,  spread: 55, origin: { x: 0 }, colors });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors });

        requestAnimationFrame(frame);
    }());

    // Big center burst after 1s
    setTimeout(() => {
        confetti({
            particleCount: 150,
            spread: 360,
            origin: { x: 0.5, y: 0.4 },
            startVelocity: 30,
            colors,
            ticks: 80,
            shapes: ['star','circle']
        });
    }, 1200);
}

/* ---- Fireworks Button ---- */
document.getElementById('fireworksBtn').addEventListener('click', () => {
    launchConfetti();
    createStarsBurst();

    setTimeout(() => {
        // Multi-source burst
        const origins = [
            { x: 0.1, y: 0.7 }, { x: 0.3, y: 0.3 },
            { x: 0.5, y: 0.5 }, { x: 0.7, y: 0.3 },
            { x: 0.9, y: 0.7 }
        ];
        origins.forEach((origin, i) => {
            setTimeout(() => {
                confetti({
                    particleCount: 100,
                    spread: 100,
                    origin,
                    startVelocity: 40,
                    colors: ['#f72585','#7209b7','#4cc9f0','#ffd60a','#ff9f1c'],
                    ticks: 80
                });
            }, i * 200);
        });
    }, 300);

    // Emoji confetti shower
    setTimeout(() => {
        confetti({
            particleCount: 50,
            spread: 120,
            origin: { x: 0.5, y: 0.2 },
            startVelocity: 25,
            ticks: 200,
            shapes: ['star'],
            colors: ['#f72585','#ffd700','#7209b7','#4cc9f0']
        });
    }, 800);
});
