// dialogue.js — every spoken line. Old Elias remembers what Mara has done:
// his greeting changes with the story stage, so the scene is worth re-reading.

import { storyStage } from './state.js';

/** Elias's greeting, by story stage. He remembers each step Mara has taken. */
export function eliasGreeting(state) {
  const stage = storyStage(state);
  if (stage === 4) {
    return [
      { speaker: 'Elias', text: 'Look at her shine, Mara. Sixty years I kept that light — and tonight you kept it too.' },
      { speaker: 'Elias', text: 'The storm can come now. The ships will find their way home.' },
    ];
  }
  if (stage === 3) {
    return [
      { speaker: 'Elias', text: 'The oil is in? Good. Now strike the flint — quick and sure, like lighting a birthday candle.' },
      { speaker: 'Elias', text: 'One spark is all she needs. Then step back and watch her wake.' },
    ];
  }
  if (stage === 2) {
    return [
      { speaker: 'Elias', text: 'You opened my old sea-chest! The oil and flint are yours — I kept them for a night like this.' },
      { speaker: 'Elias', text: 'Carry them up to the lamp room. Pour the oil first, then the flint.' },
    ];
  }
  if (stage === 1) {
    return [
      { speaker: 'Elias', text: 'Ah, the brass key! You found it hanging by the cottage door, just where I left it.' },
      { speaker: 'Elias', text: 'It opens the sea-chest by the path. Inside you will find lamp oil and a flint.' },
    ];
  }
  if (!state.eliasMet) {
    return [
      { speaker: 'Elias', text: 'Mara! The storm is coming, and the lamp is dark. Tonight the light is yours to keep.' },
      { speaker: 'Elias', text: 'First find the brass key — it hangs by the cottage door. Then open my sea-chest on the path.' },
    ];
  }
  return [
    { speaker: 'Elias', text: 'The key, Mara. It hangs by the cottage door. My old chest holds the oil and the flint.' },
  ];
}

/** Mara's inner thoughts, spoken to herself when she examines things. */
export const MARA_THOUGHTS = {
  chestLocked: 'Locked tight. The brass key must fit this — Elias always did love his locks.',
  chestEmpty: 'Empty now. The oil and flint are in my satchel, where they belong.',
  lampDry: 'The lamp is dry as bone. No oil, no light — and the storm will not wait.',
  lampNeedsFlint: 'The oil is in. Now I need a spark — the flint from the chest.',
  lampLit: 'She is lit! The beam is turning, and the whole sea can see us.',
  doorLocked: 'The cottage door is bolted for the storm. Everything I need is outside tonight.',
  keyTaken: 'The brass key, warm from the day. It fits the sea-chest, I am sure of it.',
  noKeyYet: 'An empty hook. The key must be somewhere close — Elias never hides it far.',
};

/** One line at a time: the dialogue box shows the head of the queue. */
export class DialogueBox {
  constructor(elements) {
    this.box = elements.box;
    this.speakerEl = elements.speaker;
    this.lineEl = elements.line;
    this.queue = [];
    this.current = '';
    this.shown = 0;
    this.typing = false;
    this.timer = null;
  }

  /** Queue lines and open the box. */
  say(lines) {
    this.queue.push(...lines);
    if (!this.typing) this.next();
  }

  next() {
    const line = this.queue.shift();
    if (!line) {
      this.close();
      return;
    }
    this.current = line.text;
    this.shown = 0;
    this.speakerEl.textContent = line.speaker;
    this.lineEl.textContent = '';
    this.box.hidden = false;
    this.typing = true;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.shown += 2;
      this.lineEl.textContent = this.current.slice(0, this.shown);
      if (this.shown >= this.current.length) {
        clearInterval(this.timer);
        this.typing = false;
      }
    }, 18);
  }

  /** Click/Enter: finish the line, or move to the next one. */
  advance() {
    if (this.typing) {
      clearInterval(this.timer);
      this.typing = false;
      this.lineEl.textContent = this.current;
      return;
    }
    this.next();
  }

  close() {
    clearInterval(this.timer);
    this.typing = false;
    this.box.hidden = true;
  }

  get open() {
    return !this.box.hidden;
  }
}
