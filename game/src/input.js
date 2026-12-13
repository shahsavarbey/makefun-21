export function createInput(canvas) {
  const state = {
    mouse: { x: 0, y: 0, down: false },
    clicks: [],
    keys: [],
    heldKeys: new Set()
  };

  try {
    if (canvas && typeof canvas.addEventListener === 'function') {
      const getCoords = (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = 1280 / (rect.width || 1);
        const scaleY = 720 / (rect.height || 1);
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        return {
          x: (clientX - rect.left) * scaleX,
          y: (clientY - rect.top) * scaleY
        };
      };

      canvas.addEventListener('mousemove', (e) => {
        const pos = getCoords(e);
        state.mouse.x = pos.x;
        state.mouse.y = pos.y;
      });

      canvas.addEventListener('mousedown', (e) => {
        const pos = getCoords(e);
        state.mouse.x = pos.x;
        state.mouse.y = pos.y;
        state.mouse.down = true;
        state.clicks.push({ x: pos.x, y: pos.y });
      });

      canvas.addEventListener('mouseup', (e) => {
        const pos = getCoords(e);
        state.mouse.x = pos.x;
        state.mouse.y = pos.y;
        state.mouse.down = false;
        state.clicks.push({ x: pos.x, y: pos.y, up: true });
      });

      canvas.addEventListener('mouseleave', () => {
        state.mouse.down = false;
      });
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
        }
        if (!e.repeat && !state.heldKeys.has(e.key)) {
          state.keys.push(e.key);
        }
        state.heldKeys.add(e.key);
      });

      window.addEventListener('keyup', (e) => {
        state.heldKeys.delete(e.key);
      });
    }
  } catch (e) {}

  return {
    mouse: state.mouse,
    clicks: state.clicks,
    keys: state.keys,
    heldKeys: state.heldKeys,
    poll() {
      const drainedClicks = state.clicks;
      const drainedKeys = state.keys;
      state.clicks = [];
      state.keys = [];
      return {
        clicks: drainedClicks,
        keys: drainedKeys,
        mouse: state.mouse,
        spaceHeld: state.heldKeys.has(' ')
      };
    }
  };
}
