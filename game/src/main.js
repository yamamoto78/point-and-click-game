// main.js — boots the game: screens, the walk loop, inventory, and the glue
// between the scene, the puzzle, the dialogue and the sound. Played with mouse
// and keyboard; `?shot=` picks a deterministic state for screenshots.

import { createGameState, inventorySlots, WALK_Y } from './state.js';
import { drawScene, drawHotspotMarkers } from './scene.js';
import { DialogueBox } from './dialogue.js';
import { visibleHotspots, hotspotAt, useItemOnHotspot, lightTheLamp } from './puzzle.js';
import { SoundEngine } from './audio.js';
import { attachInput, walkTargetFor } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const titleScreen = document.getElementById('title');
const endingScreen = document.getElementById('ending');
const beginButton = document.getElementById('begin');
const againButton = document.getElementById('again');
const inventoryBar = document.getElementById('inventory');
const toastEl = document.getElementById('toast');
const endStats = document.getElementById('endStats');

const state = createGameState();
const sounds = new SoundEngine();
const dialogue = new DialogueBox({
  box: document.getElementById('dialogue'),
  speaker: document.getElementById('speaker'),
  line: document.getElementById('line'),
});

let hoverHotspot = null;
let toastTimer = null;
let endingShownAt = 0;
const bootTime = performance.now();

/** A short toast line above the inventory strip. */
function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

/** Say lines through the dialogue box (also closes the toast). */
function say(lines) {
  toastEl.hidden = true;
  dialogue.say(lines);
}

/** Rebuild the inventory strip from the state: owned items show, the rest are outlines. */
function renderInventory() {
  inventoryBar.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'invLabel';
  label.textContent = 'Satchel';
  inventoryBar.appendChild(label);
  inventorySlots(state).forEach((slot, i) => {
    const button = document.createElement('button');
    button.className = 'slot' + (slot.owned ? ' owned' : '') + (state.selectedItem === slot.id ? ' selected' : '');
    button.type = 'button';
    button.setAttribute('aria-label', slot.label);
    button.innerHTML = slotIcon(slot.id) + `<span class="slotName">${slot.label}</span>`;
    button.addEventListener('click', () => {
      if (!slot.owned) {
        toast('Nothing there yet.');
        return;
      }
      sounds.click();
      state.selectedItem = state.selectedItem === slot.id ? null : slot.id;
      renderInventory();
    });
    inventoryBar.appendChild(button);
    void i;
  });
  const hint = document.createElement('span');
  hint.className = 'invHint';
  hint.textContent = 'Click an item, then click where to use it · Tab cycles hotspots';
  inventoryBar.appendChild(hint);
}

/** Small inline SVG icons for the three inventory objects. */
function slotIcon(id) {
  if (id === 'key') {
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="16" cy="24" r="9" fill="none" stroke="#d8b25e" stroke-width="4"/><path d="M24 24h18M36 24v8M42 24v6" stroke="#d8b25e" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  if (id === 'oil') {
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 20h20v18a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="#c96a2e"/><path d="M18 20v-6h10l6-6v12" fill="none" stroke="#c96a2e" stroke-width="4" stroke-linecap="round"/><path d="M20 28h8" stroke="#ffe9a8" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 34L24 12l12 22z" fill="#8d8578" stroke="#5d5648" stroke-width="3" stroke-linejoin="round"/><path d="M20 34l4-8 4 8" fill="#ffe9a8"/></svg>';
}

/** Send Mara walking to x; when she arrives she uses `after` (a hotspot id). */
function walkTo(x, after = null) {
  state.walkTarget = x;
  state.pendingAction = after;
  state.keeperFacing = x >= state.keeperX ? 1 : -1;
}

/** Use a hotspot: with an item selected, try the item; else walk over and use it. */
function useHotspot(hotspot) {
  sounds.ensure();
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    renderInventory();
    const used = useItemOnHotspot(state, item, hotspot, say, sounds);
    if (used) {
      state.stepsTaken += 1;
      renderInventory();
    }
    return;
  }
  state.focusIndex = visibleHotspots(state).indexOf(hotspot);
  walkTo(walkTargetFor(hotspot), hotspot.id);
  sounds.click();
}

/** Run the pending hotspot action once Mara has arrived. */
function arrive() {
  const id = state.pendingAction;
  state.pendingAction = null;
  if (!id) return;
  const hotspot = visibleHotspots(state).find((h) => h.id === id);
  if (!hotspot) return;
  state.stepsTaken += 1;
  hotspot.use(state, say, sounds);
  renderInventory();
  if (state.lampLit && state.screen === 'play') showEnding();
}

/** The ending screen, with the night's tally. */
function showEnding() {
  state.screen = 'ending';
  endingShownAt = performance.now();
  const minutes = Math.max(1, Math.round((performance.now() - state.startedAt) / 60000));
  endStats.textContent = `The lamp burned for ${minutes} minute${minutes === 1 ? '' : 's'} of play · ${state.stepsTaken} things done · Old Elias talked ${state.eliasTalks} time${state.eliasTalks === 1 ? '' : 's'}`;
  endingScreen.hidden = false;
  void lightTheLamp;
}

/** Start a fresh game from the title screen. */
function beginGame() {
  sounds.ensure();
  sounds.click();
  const fresh = createGameState();
  Object.assign(state, fresh, { screen: 'play', startedAt: performance.now() });
  titleScreen.hidden = true;
  endingScreen.hidden = true;
  dialogue.close();
  renderInventory();
  say([
    { speaker: 'Mara', text: 'The storm is coming, and the lamp is dark. Tonight the light is mine to keep.' },
    { speaker: 'Mara', text: 'First, the brass key — it hangs by the cottage door.' },
  ]);
}

beginButton.addEventListener('click', beginGame);
againButton.addEventListener('click', () => {
  const fresh = createGameState();
  Object.assign(state, fresh, { screen: 'play', startedAt: performance.now() });
  endingScreen.hidden = true;
  dialogue.close();
  renderInventory();
});

document.getElementById('dialogue').addEventListener('click', () => {
  dialogue.advance();
  if (!dialogue.open && state.lampLit && state.screen === 'play') showEnding();
});

attachInput(canvas, tooltip, state, {
  onHover(hot) {
    hoverHotspot = hot;
  },
  onHotspot(hot) {
    if (state.screen !== 'play') return;
    useHotspot(hot);
  },
  onWalk(x) {
    if (state.screen !== 'play') return;
    sounds.ensure();
    walkTo(x);
    sounds.step();
  },
  onFocus(hot) {
    toast(hot.useLabel);
  },
  onInventoryKey(index) {
    const slots = inventorySlots(state);
    const slot = slots[index];
    if (slot && slot.owned) {
      state.selectedItem = state.selectedItem === slot.id ? null : slot.id;
      renderInventory();
    }
  },
  onAdvanceDialogue() {
    if (dialogue.open) {
      dialogue.advance();
      if (!dialogue.open && state.lampLit && state.screen === 'play') showEnding();
    } else {
      const list = visibleHotspots(state);
      if (state.focusIndex >= 0 && list[state.focusIndex]) useHotspot(list[state.focusIndex]);
    }
  },
  onCloseDialogue() {
    dialogue.close();
  },
});

/** One frame: walk Mara, then paint the scene and its markers. */
function frame(now) {
  const t = (now - bootTime) / 1000;
  if (state.walkTarget !== null) {
    const dx = state.walkTarget - state.keeperX;
    const step = 2.6;
    if (Math.abs(dx) <= step) {
      state.keeperX = state.walkTarget;
      state.walkTarget = null;
      arrive();
    } else {
      state.keeperX += Math.sign(dx) * step;
      if (Math.floor(now / 260) !== Math.floor((now - 16) / 260)) sounds.step();
    }
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawScene(ctx, state, t);
  if (state.screen === 'play') {
    drawHotspotMarkers(ctx, visibleHotspots(state), state.focusIndex, t);
  }
  // A soft label over the hovered hotspot, drawn on the canvas.
  if (hoverHotspot && state.screen === 'play') {
    const label = state.selectedItem
      ? `Use ${state.selectedItem} on ${hoverHotspot.label}`
      : hoverHotspot.useLabel;
    ctx.font = '600 15px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const x = Math.max(8, Math.min(1280 - w - 8, hoverHotspot.marker.x - w / 2));
    const y = Math.max(8, hoverHotspot.marker.y - 44);
    ctx.fillStyle = 'rgba(20, 20, 40, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, x + 10, y + 18);
  }
  void WALK_Y;
  void hotspotAt;
  requestAnimationFrame(frame);
}

// Boot: a `?shot=` value stages a deterministic frame for screenshots.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || '';
if (shot) {
  applyShot(state, shot, dialogue);
  if (shot === 'start') {
    titleScreen.hidden = false;
    endingScreen.hidden = true;
  } else {
    titleScreen.hidden = true;
    if (shot === 'end') {
      endingScreen.hidden = false;
      endStats.textContent = 'The lamp burned for 4 minutes of play · 14 things done · Old Elias talked 2 times';
    } else {
      endingScreen.hidden = true;
    }
  }
  renderInventory();
} else {
  renderInventory();
}
requestAnimationFrame(frame);
