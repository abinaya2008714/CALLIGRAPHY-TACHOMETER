import { GameState } from './engine/state.js';
import { InputHandler } from './engine/input.js';
import { AdventureEnvironment } from './world/environment.js';
import { Player } from './entities/player.js';
import { Tachometer } from './ui/tachometer.js';
import { PressureGauge } from './ui/pressureGauge.js';
import { TutorialLevel } from './world/tutorialLevel.js';
import { ScoringSystem } from './engine/scoring.js';
import { DetailedHUD } from './ui/hud.js';
import { FeedbackSystem } from './ui/feedback.js';
import { EndScreen } from './ui/endScreen.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const gameState = new GameState();
const input = new InputHandler(canvas);
let environment = new AdventureEnvironment(gameState.viewport.width, gameState.viewport.height);
let player = new Player(gameState.viewport.width / 2, gameState.viewport.height / 2);
const tachometer = new Tachometer();
let pressureGauge = new PressureGauge();
let tutorialLevel = new TutorialLevel();
let scoring = new ScoringSystem();
const detailedHud = new DetailedHUD();
let feedback = new FeedbackSystem();
const endScreen = new EndScreen();
let overpressureTimer = 0;

function restartGame() {
  const { width, height, dpr } = gameState.viewport;
  Object.assign(gameState, new GameState());
  gameState.setViewport(width, height, dpr);
  environment = new AdventureEnvironment(width, height);
  player = new Player(width / 2, height / 2);
  pressureGauge = new PressureGauge();
  tutorialLevel = new TutorialLevel();
  scoring = new ScoringSystem();
  feedback = new FeedbackSystem();
  throttleCooldown = 0;
  overpressureTimer = 0;
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  gameState.setViewport(width, height, dpr);
  environment.resize(width, height);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let throttleCooldown = 0;

function updatePhysics(dt) {
  throttleCooldown = Math.max(0, throttleCooldown - dt);
  const throttleDelta = input.getThrottleDelta(dt);
  if (throttleDelta !== 0 && (gameState.stats.level < 4 || throttleCooldown <= 0)) {
    gameState.stats.shaftThrottle = Math.max(0.25, Math.min(2.5, gameState.stats.shaftThrottle + throttleDelta));
    if (gameState.stats.level >= 4) {
      throttleCooldown = 0.85;
    }
  }
  if (gameState.stats.shaftThrottle > 1.2 && player.ink > 0) {
    player.ink = Math.max(0, player.ink - (gameState.stats.shaftThrottle - 1.2) * 8 * dt);
  } else if (player.ink <= 0 && gameState.stats.shaftThrottle > 1.0) {
    gameState.stats.shaftThrottle = 1.0;
  }

  if (input.pointer.justPressed) {
    const { width, height } = gameState.viewport;
    // Click on Pressure Gauge (bottom-left) to vent pressure
    if (Math.hypot(input.pointer.x - 74, input.pointer.y - (height - 74)) <= 48) {
      pressureGauge.pressure = Math.max(15, pressureGauge.pressure - 20);
    }
    // Click on Tachometer Dial (bottom-right) to reset throttle to 1.0x
    if (Math.hypot(input.pointer.x - (width - 82), input.pointer.y - (height - 82)) <= 56) {
      gameState.stats.shaftThrottle = 1.0;
    }
  }

  player.update(dt, input, gameState.viewport, gameState);
  environment.resolveCollisions(player);
  environment.update(dt, player, input, gameState, pressureGauge);
  tachometer.update(dt, player, gameState);
  pressureGauge.update(
    dt,
    environment.shaftSim,
    gameState.stats.shaftThrottle,
    player.inInkSpill,
    gameState.stats.level
  );
  tutorialLevel.update(dt, { gameState, environment, pressureGauge, player });
  scoring.update(dt, {
    shaftSim: environment.shaftSim,
    pressureGauge,
    player,
    tutorialLevel,
  });
  detailedHud.update({
    gameState,
    shaftSim: environment.shaftSim,
    pressureGauge,
    player,
    tutorialLevel,
  });
  feedback.update(dt, {
    gameState,
    shaftSim: environment.shaftSim,
    pressureGauge,
    player,
  });

  if (tutorialLevel.level5Completed) {
    gameState.mode = 'WIN';
  } else if (pressureGauge.pressure >= 99.5) {
    overpressureTimer += dt;
    if (overpressureTimer >= 1.5) {
      gameState.mode = 'LOSE';
    }
  } else {
    overpressureTimer = 0;
  }

  gameState.stats.rpm = Math.round(tachometer.displayRpm);
  gameState.stats.ink = Math.round(player.ink);
  gameState.stats.activeSeals = environment.seals.filter((s) => s.active).length;
}

function renderScene() {
  const { width, height } = gameState.viewport;
  ctx.clearRect(0, 0, width, height);

  environment.render(ctx);
  player.render(ctx);
  tachometer.render(ctx, width, height);
  pressureGauge.render(ctx, width, height);
  tutorialLevel.render(ctx, width);
  feedback.render(ctx, width, height);
  endScreen.render(ctx, width, height, {
    mode: gameState.mode,
    gameState,
    scoring,
    shaftSim: environment.shaftSim,
  });

  if (gameState.isPaused()) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 17, 21, 0.55)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#d4af37';
    ctx.font = '700 24px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAUSED — Press P or Esc to Resume', width / 2, height / 2);
    ctx.restore();
  }
}

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (gameState.mode === 'WIN' || gameState.mode === 'LOSE') {
    if (input.isInteractJustPressed() || input.pointer.justPressed) {
      restartGame();
    }
  } else {
    if (input.isPauseJustPressed()) {
      gameState.togglePause();
    }

    if (!gameState.isPaused()) {
      gameState.updateTiming(dt);
      updatePhysics(dt);
    }
  }

  renderScene();
  input.endFrame();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
