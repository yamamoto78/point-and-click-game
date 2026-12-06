// puzzle.js — the hotspots and the puzzle chain: brass key, sea-chest, lamp oil,
// flint, and the lamp itself. Every hotspot answers at once when clicked, and the
// keeper walks to it first. Using an inventory item on a hotspot is how puzzles solve.

import { ANCHORS } from './scene.js';
import { eliasGreeting, MARA_THOUGHTS } from './dialogue.js';

/**
 * The hotspots of the scene. Each has a canvas hit box, a marker for the glint,
 * a ground point the keeper walks to, a label for the cursor, and a use() that
 * runs when the keeper arrives. `visible(state)` hides spent hotspots.
 */
export const HOTSPOTS = [
  {
    id: 'keyHook',
    label: 'Brass key',
    useLabel: 'Take the brass key',
    box: { x: 272, y: 428, w: 52, h: 66 },
    marker: ANCHORS.keyHook,
    walkTo: 280,
    visible: (s) => !s.hasKey,
    use(state, say, sounds) {
      state.hasKey = true;
      sounds.pickup();
      say([{ speaker: 'Mara', text: MARA_THOUGHTS.keyTaken }]);
    },
  },
  {
    id: 'seaChest',
    label: 'Sea-chest',
    useLabel: 'Open the sea-chest',
    box: { x: 436, y: 540, w: 100, h: 62 },
    marker: ANCHORS.seaChest,
    walkTo: 486,
    visible: () => true,
    use(state, say, sounds) {
      if (state.chestOpen) {
        say([{ speaker: 'Mara', text: MARA_THOUGHTS.chestEmpty }]);
        return;
      }
      if (!state.hasKey) {
        sounds.locked();
        say([{ speaker: 'Mara', text: MARA_THOUGHTS.chestLocked }]);
        return;
      }
      state.chestOpen = true;
      state.hasOil = true;
      state.hasFlint = true;
      sounds.unlock();
      say([
        { speaker: 'Mara', text: 'The key turns! Inside: a can of lamp oil and a flint, wrapped in oilcloth.' },
        { speaker: 'Mara', text: 'Elias kept them ready for a night like this. Now, up to the lamp room.' },
      ]);
    },
  },
  {
    id: 'elias',
    label: 'Old Elias',
    useLabel: 'Talk to Old Elias',
    box: { x: 872, y: 480, w: 66, h: 140 },
    marker: ANCHORS.elias,
    walkTo: 845,
    visible: () => true,
    use(state, say, sounds) {
      sounds.talk();
      state.eliasMet = true;
      state.eliasTalks += 1;
      say(eliasGreeting(state));
    },
  },
  {
    id: 'lampRoom',
    label: 'Lamp room',
    useLabel: 'Use the lamp room',
    box: { x: 1036, y: 118, w: 112, h: 84 },
    marker: ANCHORS.lampRoom,
    walkTo: 1010,
    visible: () => true,
    use(state, say, sounds) {
      if (state.lampLit) {
        say([{ speaker: 'Mara', text: MARA_THOUGHTS.lampLit }]);
        return;
      }
      if (!state.hasOil) {
        sounds.locked();
        say([{ speaker: 'Mara', text: MARA_THOUGHTS.lampDry }]);
        return;
      }
      if (!state.oilPoured) {
        state.oilPoured = true;
        sounds.pour();
        say([{ speaker: 'Mara', text: 'The oil glugs into the lamp. Now a spark — the flint from the chest.' }]);
        return;
      }
      if (!state.hasFlint) {
        say([{ speaker: 'Mara', text: MARA_THOUGHTS.lampNeedsFlint }]);
        return;
      }
      lightTheLamp(state, say, sounds);
    },
  },
  {
    id: 'cottageDoor',
    label: 'Cottage door',
    useLabel: 'Try the cottage door',
    box: { x: 148, y: 484, w: 60, h: 98 },
    marker: ANCHORS.cottageDoor,
    walkTo: 210,
    visible: () => true,
    use(state, say, sounds) {
      sounds.locked();
      say([{ speaker: 'Mara', text: MARA_THOUGHTS.doorLocked }]);
    },
  },
];

/** The lamp catches: light, sound, and the ending, a breath later. */
export function lightTheLamp(state, say, sounds) {
  state.lampLit = true;
  sounds.ignite();
  say([
    { speaker: 'Mara', text: 'The flint sparks — once, twice — and the wick catches!' },
    { speaker: 'Mara', text: 'Light pours over the sea. The ships will see us. The storm can come.' },
  ]);
}

/** The hotspots the player can use right now, in a stable order. */
export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => h.visible(state));
}

/** The hotspot whose box holds the point, or null. */
export function hotspotAt(state, x, y) {
  for (const h of visibleHotspots(state)) {
    if (x >= h.box.x && x <= h.box.x + h.box.w && y >= h.box.y && y <= h.box.y + h.box.h) {
      return h;
    }
  }
  return null;
}

/**
 * Using an inventory item on a hotspot: the story solves from the objects, not
 * from combining everything with everything. Returns true when the item was used.
 */
export function useItemOnHotspot(state, itemId, hotspot, say, sounds) {
  if (hotspot.id === 'seaChest' && itemId === 'key' && !state.chestOpen) {
    hotspot.use(state, say, sounds);
    return true;
  }
  if (hotspot.id === 'lampRoom' && itemId === 'oil' && !state.oilPoured) {
    hotspot.use(state, say, sounds);
    return true;
  }
  if (hotspot.id === 'lampRoom' && itemId === 'flint' && state.oilPoured && !state.lampLit) {
    lightTheLamp(state, say, sounds);
    return true;
  }
  if (hotspot.id === 'lampRoom' && itemId === 'flint' && !state.oilPoured) {
    say([{ speaker: 'Mara', text: 'No spark will catch a dry lamp. Oil first, then the flint.' }]);
    return true;
  }
  if (hotspot.id === 'lampRoom' && itemId === 'oil' && state.oilPoured) {
    say([{ speaker: 'Mara', text: 'The lamp is already full of oil. Now it needs the spark.' }]);
    return true;
  }
  say([{ speaker: 'Mara', text: 'That does not belong here. The story will tell me what fits.' }]);
  return false;
}
