/**
 * Centralized GameState manages lifecycle mode, viewport metrics,
 * physics timing, and live telemetry for the G1336 Calligraphy Tachometer.
 */
export class GameState {
  constructor() {
    this.mode = 'PLAYING'; // 'PLAYING' | 'PAUSED'
    this.viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: window.devicePixelRatio || 1,
    };
    this.physics = {
      deltaTime: 0,
      elapsedTime: 0,
      fps: 60,
    };
    this.stats = {
      level: 1,
      rpm: 0,
      ink: 100,
      shaftThrottle: 1.0,
      activeSeals: 0,
      distanceTraveled: 0,
    };
  }

  togglePause() {
    this.mode = this.mode === 'PLAYING' ? 'PAUSED' : 'PLAYING';
  }

  isPaused() {
    return this.mode === 'PAUSED';
  }

  setViewport(width, height, dpr) {
    this.viewport.width = width;
    this.viewport.height = height;
    this.viewport.dpr = dpr;
  }

  updateTiming(dt) {
    this.physics.deltaTime = dt;
    this.physics.elapsedTime += dt;
    if (dt > 0) {
      const instantFps = 1 / dt;
      this.physics.fps += (instantFps - this.physics.fps) * 0.1;
    }
  }
}
