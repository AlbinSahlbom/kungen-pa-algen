/** Tangenter, knappar och känslighet. Tangenterna anges som KeyboardEvent.code. */
export const CONTROLS = {
  keys: {
    left: ['ArrowLeft', 'KeyA'],
    right: ['ArrowRight', 'KeyD'],
    up: ['ArrowUp', 'KeyW'],
    down: ['ArrowDown', 'KeyS'],
    horn: ['Space'],
    pause: ['KeyP', 'Escape'],
    confirm: ['Enter', 'Space'],
    back: ['Escape', 'Backspace'],
  },
  /** Knappnummer enligt webbläsarnas standardlayout för handkontroller. */
  pad: {
    horn: 0,
    confirm: 0,
    back: 1,
    pause: 9,
    up: 12,
    down: 13,
    left: 14,
    right: 15,
    deadZone: 0.25,
    menuThreshold: 0.6,
  },
  touch: {
    /** Hur långt älgen flyttas per pixel som fingret dras. */
    dragScale: 1.25,
    /** Ett tryck som rör sig längre än så här räknas inte som ett tryck på en knapp. */
    tapSlop: 10,
  },
} as const;

export type Action = keyof typeof CONTROLS.keys;
