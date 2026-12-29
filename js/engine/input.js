/**
 * InputHandler manages keyboard and mouse/pointer state for the 2D Canvas environment.
 */
export class InputHandler {
  constructor(canvas) {
    this.keys = new Set();
    this.justPressedKeys = new Set();
    this.pointer = {
      x: 0,
      y: 0,
      active: false,
      isDown: false,
      justPressed: false,
      wheelDelta: 0,
    };

    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) {
        this.justPressedKeys.add(e.code);
      }
      this.keys.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.justPressedKeys.clear();
      this.pointer.isDown = false;
    });

    const updatePointerPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.active = true;
    };

    canvas.addEventListener('mousemove', updatePointerPos);
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        updatePointerPos(e);
        this.pointer.isDown = true;
        this.pointer.justPressed = true;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.pointer.isDown = false;
      }
    });
    canvas.addEventListener('mouseleave', () => {
      this.pointer.active = false;
    });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.pointer.wheelDelta += Math.sign(e.deltaY);
    }, { passive: false });
  }

  getMovementVector() {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;

    const length = Math.hypot(dx, dy);
    if (length > 0) {
      dx /= length;
      dy /= length;
    }

    return { x: dx, y: dy };
  }

  isSurgePressed() {
    return this.keys.has('Space');
  }

  isPauseJustPressed() {
    return this.justPressedKeys.has('KeyP') || this.justPressedKeys.has('Escape');
  }

  isInteractJustPressed() {
    return this.justPressedKeys.has('KeyE') || this.justPressedKeys.has('Enter');
  }

  getThrottleDelta(dt) {
    let delta = 0;
    if (this.keys.has('BracketRight') || this.keys.has('KeyR')) delta += 0.85 * dt;
    if (this.keys.has('BracketLeft') || this.keys.has('KeyQ')) delta -= 0.85 * dt;
    if (this.pointer.wheelDelta !== 0) {
      delta -= this.pointer.wheelDelta * 0.12;
    }
    return delta;
  }

  endFrame() {
    this.justPressedKeys.clear();
    this.pointer.justPressed = false;
    this.pointer.wheelDelta = 0;
  }
}
