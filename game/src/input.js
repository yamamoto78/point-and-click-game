// input.js — mouse and keyboard. Click a hotspot and Mara walks there, then uses
// it; click the ground and she walks. Tab cycles hotspots, Enter uses the focused
// one, Esc closes dialogue, 1-3 pick an inventory item.

import { hotspotAt, visibleHotspots } from './puzzle.js';
import { WALK_Y } from './state.js';

/** Canvas coordinates from a mouse event, honoring the canvas's displayed size. */
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

/**
 * Wire the canvas and the document to the game. `handlers` carries the game's
 * own callbacks: onHotspot(hotspot), onWalk(x), onHover(hotspot|null),
 * onInventoryKey(index), onAdvanceDialogue(), onCloseDialogue().
 */
export function attachInput(canvas, tooltip, state, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    const hot = hotspotAt(state, p.x, p.y);
    handlers.onHover(hot, event);
    if (hot) {
      tooltip.hidden = false;
      tooltip.textContent = state.selectedItem ? `Use ${itemName(state.selectedItem)} on ${hot.label}` : hot.useLabel;
      tooltip.style.left = `${event.clientX + 14}px`;
      tooltip.style.top = `${event.clientY + 10}px`;
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.hidden = true;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    tooltip.hidden = true;
    handlers.onHover(null, null);
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    const hot = hotspotAt(state, p.x, p.y);
    if (hot) {
      handlers.onHotspot(hot);
      return;
    }
    // Clicking the ground walks Mara there (clamped to the path).
    const x = Math.max(60, Math.min(1220, p.x));
    handlers.onWalk(x);
  });

  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') return;
    if (event.key === 'Escape') {
      handlers.onCloseDialogue();
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      handlers.onAdvanceDialogue();
      event.preventDefault();
      return;
    }
    if (event.key === 'Tab') {
      const list = visibleHotspots(state);
      if (list.length === 0) return;
      state.focusIndex = (state.focusIndex + 1) % list.length;
      handlers.onFocus(list[state.focusIndex]);
      event.preventDefault();
      return;
    }
    if (event.key >= '1' && event.key <= '3') {
      handlers.onInventoryKey(Number(event.key) - 1);
    }
  });
}

/** A friendly name for an inventory item id, for the cursor label. */
function itemName(itemId) {
  return itemId === 'key' ? 'brass key' : itemId === 'oil' ? 'lamp oil' : 'flint';
}

/** The ground point Mara walks to for a hotspot, clamped to the path. */
export function walkTargetFor(hotspot) {
  return Math.max(60, Math.min(1220, hotspot.walkTo));
}

export { WALK_Y };
