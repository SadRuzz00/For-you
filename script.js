/* ============================================================
   script.js — For You: Our Story
   Handles: particles, screen transitions, button interactions
   ============================================================ */

/* ──────────────────────────────────────────
   1. FLOATING PARTICLE CANVAS (background)
────────────────────────────────────────── */
const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');
let W, H, particles = [];

/**
 * Resize canvas to match window size.
 * Called on load and whenever window resizes.
 */
function resizeCanvas() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

/** Single floating petal/dot particle */
class Particle {
  constructor() {
    this.reset(true); // true = random starting Y (so canvas isn't empty on load)
  }

  reset(randomY) {
    this.x   = Math.random() * W;
    this.y   = randomY ? Math.random() * H : -10;  // start above screen if not randomY
    this.r   = Math.random() * 2 + 0.4;
    this.vx  = (Math.random() - 0.5) * 0.35;       // slight horizontal drift
    this.vy  = Math.random() * 0.55 + 0.2;          // fall speed
    this.alpha = Math.random() * 0.45 + 0.1;
    this.rot = Math.random() * Math.PI * 2;
    this.rotV = (Math.random() - 0.5) * 0.04;       // spin speed

    // Petal color palette
    const colors = ['#e8a0b0', '#f2c4ce', '#c8566e', '#c4b5fd', '#fde68a', '#ffffff'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x   += this.vx;
    this.y   += this.vy;
    this.rot += this.rotV;
    if (this.y > H + 10) this.reset(false); // recycle when off screen
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle   = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, this.r, this.r * 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Create initial particles
for (let i = 0; i < 55; i++) {
  particles.push(new Particle());
}

// Animation loop
(function animationLoop() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animationLoop);
})();


/* ──────────────────────────────────────────
   2. SCREEN TRANSITIONS
────────────────────────────────────────── */

/**
 * Transition to a new screen by ID.
 * Fades out the current active screen, then fades in the target screen.
 * @param {string} id - The ID of the screen element to show
 */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(screen => {
    if (screen.classList.contains('active')) {
      screen.classList.add('exit');
      screen.classList.remove('active');
      setTimeout(() => screen.classList.remove('exit'), 600);
    }
  });

  setTimeout(() => {
    const next = document.getElementById(id);
    next.classList.add('active');

    // Always scroll story to top when entering
    if (id === 'screen-story') {
      next.scrollTop = 0;
    }
  }, 300);
}

/** Go to the story screen (triggered by YES button) */
function goStory() {
  showScreen('screen-story');
  burstConfetti();
}

/** Go to the "No" response screen */
function goNo() {
  showScreen('screen-no');
}

/** Go back to the ask screen (start) */
function goAsk() {
  showScreen('screen-ask');
}


/* ──────────────────────────────────────────
   3. NO BUTTON — RUNS AWAY ON HOVER
────────────────────────────────────────── */

/**
 * Makes the "No" button jump to a random position on the screen.
 * Called on mouseenter of the No button.
 * @param {HTMLElement} btn - The No button element
 */
function runAway(btn) {
  const margin = 60;
  const bw = btn.offsetWidth;
  const bh = btn.offsetHeight;

  // Pick a random position that stays within the viewport
  const newX = Math.random() * (window.innerWidth  - bw - margin) + margin / 2;
  const newY = Math.random() * (window.innerHeight - bh - margin) + margin / 2;

  btn.classList.add('run');   // switches to position:fixed
  btn.style.left = newX + 'px';
  btn.style.top  = newY + 'px';
}


/* ──────────────────────────────────────────
   4. CONFETTI BURST (on Yes click)
────────────────────────────────────────── */

/**
 * Fires a burst of colorful dots from the center of the screen.
 * Each dot is a small div that animates outward and fades.
 */
function burstConfetti() {
  const colors = ['#e8a0b0', '#f2c4ce', '#c8566e', '#c4b5fd', '#fde68a', '#a78bfa'];

  for (let i = 0; i < 36; i++) {
    setTimeout(() => {
      const dot = document.createElement('div');

      dot.style.cssText = `
        position: fixed;
        pointer-events: none;
        z-index: 999;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: 50%;
        top: 50%;
        animation: burstFly ${(Math.random() * 0.8 + 0.5).toFixed(2)}s ease forwards;
        --dx: ${(Math.random() * 240 - 120).toFixed(0)}px;
        --dy: ${(Math.random() * 240 - 120).toFixed(0)}px;
      `;

      document.body.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove()); // clean up after animation
    }, i * 22); // stagger each dot slightly
  }
}