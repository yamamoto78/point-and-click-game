// state.js — the game's single source of truth: flags, inventory and walk state.
// Nothing here draws or listens; other modules read and change this object.

export const WALK_Y = 622; // the cliff path the keeper walks along

export function createGameState() {
  return {
    screen: 'title', // 'title' | 'play' | 'ending'
    // Puzzle chain: key -> chest -> oil + flint -> lamp.
    hasKey: false,
    chestOpen: false,
    hasOil: false,
    hasFlint: false,
    oilPoured: false,
    lampLit: false,
    // The old keeper remembers every step.
    eliasMet: false,
    eliasTalks: 0,
    // Keeper position and walking.
    keeperX: 210,
    keeperFacing: 1, // 1 = right, -1 = left
    walkTarget: null, // x the keeper is walking toward, or null
    pendingAction: null, // hotspot id to use once the keeper arrives
    // Inventory: the selected slot, or null.
    selectedItem: null,
    // Dialogue queue: [{ speaker, text }].
    dialogue: [],
    dialogueOpen: false,
    // Keyboard focus: index into the visible hotspot list, or -1.
    focusIndex: -1,
    // Ending stats.
    stepsTaken: 0,
    startedAt: 0,
    // Shot mode ('' in normal play) drives deterministic screenshots.
    shot: '',
  };
}

/** The inventory slots, in strip order. Locked slots show as empty outlines. */
export function inventorySlots(state) {
  return [
    { id: 'key', label: 'Brass key', owned: state.hasKey },
    { id: 'oil', label: 'Lamp oil', owned: state.hasOil },
    { id: 'flint', label: 'Flint', owned: state.hasFlint },
  ];
}

/** How far along the lamp-lighting chain the player is (0-4), for Elias's memory. */
export function storyStage(state) {
  if (state.lampLit) return 4;
  if (state.oilPoured) return 3;
  if (state.chestOpen) return 2;
  if (state.hasKey) return 1;
  return 0;
}

/** True once the lamp is lit and the tale is over. */
export function isFinished(state) {
  return state.lampLit;
}
