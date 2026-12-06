// shots.js — deterministic states for the screenshots: the same `?shot=` value
// always paints the same frame. Real gameplay states, set up as if the player
// had just reached them; nothing here is drawn only for a screenshot.

/**
 * Apply a shot preset to a fresh state. Returns the screen the game should show.
 *   start  — the title screen over the dusk scene.
 *   play   — mid-game: key and oil in hand, talking to Old Elias.
 *   puzzle — at the lamp room, oil poured, flint chosen, ready to strike.
 *   end    — the lamp lit, the ending screen.
 */
export function applyShot(state, shot, dialogue) {
  state.shot = shot;
  if (shot === 'start') {
    state.screen = 'title';
    state.keeperX = 210;
    return;
  }
  if (shot === 'play') {
    state.screen = 'play';
    state.hasKey = true;
    state.hasOil = true;
    state.keeperX = 780;
    state.keeperFacing = 1;
    state.eliasMet = true;
    dialogue.say([
      { speaker: 'Elias', text: 'You opened my old sea-chest! The oil and flint are yours — I kept them for a night like this.' },
      { speaker: 'Elias', text: 'Carry them up to the lamp room. Pour the oil first, then the flint.' },
    ]);
    // Hold the first line fully typed so the screenshot reads cleanly.
    dialogue.advance();
    return;
  }
  if (shot === 'puzzle') {
    state.screen = 'play';
    state.hasKey = true;
    state.chestOpen = true;
    state.hasOil = true;
    state.hasFlint = true;
    state.oilPoured = true;
    state.selectedItem = 'flint';
    state.keeperX = 1010;
    state.keeperFacing = 1;
    dialogue.say([
      { speaker: 'Mara', text: 'The oil is in. Now a spark — strike the flint on the lamp room door.' },
    ]);
    dialogue.advance();
    return;
  }
  if (shot === 'end') {
    state.screen = 'ending';
    state.hasKey = true;
    state.chestOpen = true;
    state.hasOil = true;
    state.hasFlint = true;
    state.oilPoured = true;
    state.lampLit = true;
    state.keeperX = 1010;
    state.keeperFacing = -1;
    state.stepsTaken = 14;
    return;
  }
  state.screen = 'title';
}
