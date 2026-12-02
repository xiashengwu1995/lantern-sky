// Keyboard and mouse, read as held directions plus one-shot actions.
// An action is handed out once, so a single key press never double-fires.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM,
  Space: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyR: ACTION_RESTART,
};

export function createInput(canvas) {
  const held = new Set();
  const queue = [];
  const mouse = { x: null, down: false };

  function pushAction(action) {
    if (!queue.includes(action)) queue.push(action);
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(event.code);
    const action = KEY_ACTIONS[event.code];
    if (action) pushAction(action);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
    mouse.down = false;
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  });
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    mouse.down = true;
    pushAction(ACTION_CONFIRM);
  });
  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  return {
    get steer() {
      if (held.has('ArrowLeft') || held.has('KeyA')) return -1;
      if (held.has('ArrowRight') || held.has('KeyD')) return 1;
      return 0;
    },
    get burning() {
      return held.has('ArrowUp') || held.has('KeyW') || held.has('Space') || mouse.down;
    },
    get mouseX() {
      return mouse.x;
    },
    takeAction() {
      return queue.shift() ?? null;
    },
  };
}
