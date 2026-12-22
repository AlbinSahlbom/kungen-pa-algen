/** Hela spelets palett. En bokstav per färg, så att små bilder kan ritas som text. */
export const PALETT = {
  // Mörka toner och konturer
  k: '#14100f',
  K: '#2a1c18',
  n: '#0d1a17',
  // Päls, trä och läder
  a: '#3a2417',
  b: '#5a3821',
  c: '#7a4f2c',
  d: '#9c6b3c',
  e: '#c08d54',
  f: '#e0bd84',
  F: '#f6e3b8',
  // Rött
  r: '#5e1626',
  R: '#94212f',
  s: '#c8373f',
  S: '#ec6a5e',
  // Guld
  g: '#8a5a1e',
  G: '#c98a2b',
  y: '#f2c14e',
  Y: '#fdeaa0',
  // Hud
  h: '#b5764f',
  H: '#e3a97a',
  I: '#f7d0a4',
  // Grått, stål och vitt
  l: '#3a4048',
  m: '#5f6873',
  o: '#8d98a3',
  p: '#bfcad2',
  w: '#eef4f5',
  // Grönt
  t: '#16302a',
  u: '#1f4a37',
  v: '#2f6a42',
  V: '#4a8a4a',
  x: '#76b055',
  X: '#aed477',
  // Myrens dova gröna
  A: '#2b2f1e',
  B: '#45492a',
  C: '#686b3a',
  D: '#949556',
  // Vatten och is
  E: '#1b3a57',
  P: '#2c5f86',
  O: '#5599bd',
  N: '#a5d5e4',
  M: '#d8eff4',
  // Blått och lila
  q: '#24446b',
  Q: '#3f78a8',
  z: '#86c5de',
  j: '#54305e',
  J: '#8b4f8f',
} as const;

export type Farg = keyof typeof PALETT;

/** Färgskalor från mörkt till ljust, för skuggning. */
export const SKALA = {
  pals: ['a', 'b', 'c', 'd'],
  ljuspals: ['c', 'd', 'e', 'f'],
  horn: ['c', 'e', 'f', 'F'],
  mantel: ['r', 'R', 's', 'S'],
  guld: ['g', 'G', 'y', 'Y'],
  hud: ['h', 'H', 'H', 'I'],
  stal: ['l', 'm', 'o', 'p'],
  vitt: ['o', 'p', 'w', 'w'],
  varg: ['l', 'm', 'o', 'p'],
  lader: ['a', 'b', 'c', 'd'],
  gront: ['t', 'u', 'v', 'V'],
  gran: ['t', 'u', 'v', 'V'],
  myr: ['A', 'B', 'C', 'D'],
  vatten: ['n', 't', 'q', 'Q'],
  bloss: ['q', 'Q', 'z', 'w'],
  lila: ['r', 'j', 'J', 'p'],
  blekhud: ['m', 'v', 'x', 'X'],
  fors: ['E', 'P', 'O', 'N'],
  is: ['P', 'O', 'N', 'M'],
  orm: ['t', 'u', 'P', 'O'],
  sten: ['l', 'm', 'o', 'p'],
  tra: ['b', 'c', 'd', 'e'],
} as const satisfies Record<string, readonly Farg[]>;

export type Skala = readonly Farg[];
