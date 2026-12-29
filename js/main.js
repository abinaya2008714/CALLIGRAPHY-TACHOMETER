import { InputHandler } from './engine/input.js';
import { AdventureEnvironment } from './world/environment.js';
import { Player } from './entities/player.js';
import { Tachometer } from './ui/tachometer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let width = window.innerWidth;
let height = window.innerHeight;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();

const input = new InputHandler(canvas);
const environment = new AdventureEnvironment(width, height);
const player = new Player(width / 2, height / 2);
const tachometer = new Tachometer();

window.addEventListener('resize', () => {
  resizeCanvas();
  environment.resize(width, height);
});

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Update
  player.update(dt, input, { width, height });
  environment.update(dt, player);
  tachometer.update(dt, player);

  // Render
  ctx.clearRect(0, 0, width, height);
  environment.render(ctx);
  player.render(ctx);
  tachometer.render(ctx, width, height);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
