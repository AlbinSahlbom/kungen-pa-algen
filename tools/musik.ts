/** Låtarna är egna kompositioner. Noterna skrivs som ton:längd i åttondelar, med | mellan takter. */
export interface Lat {
  namn: string;
  /** Slag per minut. */
  tempo: number;
  /** Åttondelar per takt. */
  takt: number;
  /** Vilka delar som spelas, i ordning. En stämma läggs till när `stamma` är sant. */
  form: readonly { del: string; stamma: boolean; oktav?: number }[];
  delar: Record<string, { melodi: string; ackord: string }>;
  trummor: 'lugn' | 'vals' | 'marsch' | 'jakt' | 'dimma';
  klang: { melodi: number; stamma: number };
}

export const LATAR: readonly Lat[] = [
  {
    namn: 'titel',
    tempo: 100,
    takt: 6,
    trummor: 'lugn',
    klang: { melodi: 0.25, stamma: 0.5 },
    form: [
      { del: 'a', stamma: false },
      { del: 'b', stamma: false },
      { del: 'a', stamma: true },
      { del: 'b', stamma: true },
    ],
    delar: {
      a: {
        melodi:
          'D4:2 F4:2 A4:2 | G4:3 F4:1 E4:2 | F4:2 A4:2 D5:2 | C5:3 B4:1 A4:2 | ' +
          'D5:2 C5:1 B4:1 A4:2 | G4:2 A4:1 G4:1 F4:2 | E4:2 F4:1 E4:1 C4:2 | D4:6',
        ackord: 'Dm C Dm Am Dm G C Dm',
      },
      b: {
        melodi:
          'A4:3 B4:1 C5:2 | B4:3 A4:1 G4:2 | A4:3 G4:1 F4:2 | E4:4 A4:2 | ' +
          'D5:3 C5:1 A4:2 | B4:2 G4:2 B4:2 | A4:1 G4:1 F4:1 E4:1 C4:2 | D4:6',
        ackord: 'F G F Am Dm G C Dm',
      },
    },
  },
  {
    namn: 'stall',
    tempo: 126,
    takt: 6,
    trummor: 'vals',
    klang: { melodi: 0.5, stamma: 0.25 },
    form: [
      { del: 'a', stamma: false },
      { del: 'b', stamma: false },
      { del: 'a', stamma: true },
      { del: 'b', stamma: true },
    ],
    delar: {
      a: {
        melodi:
          'G4:2 B4:2 D5:2 | E5:3 D5:1 B4:2 | C5:2 A4:2 F#4:2 | G4:4 D4:2 | ' +
          'G4:2 B4:2 D5:2 | G5:3 F#5:1 E5:2 | D5:2 C5:1 B4:1 A4:2 | G4:6',
        ackord: 'G C D G G C D G',
      },
      b: {
        melodi:
          'E5:2 E5:1 D5:1 C5:2 | D5:2 D5:1 C5:1 B4:2 | C5:2 C5:1 B4:1 A4:2 | B4:4 G4:2 | ' +
          'E5:2 G5:2 E5:2 | D5:2 B4:2 G4:2 | A4:1 B4:1 A4:1 F#4:1 D4:2 | G4:6',
        ackord: 'C G Am Em C G D G',
      },
    },
  },
  {
    namn: 'bana1',
    tempo: 138,
    takt: 8,
    trummor: 'marsch',
    klang: { melodi: 0.25, stamma: 0.125 },
    form: [
      { del: 'a', stamma: false },
      { del: 'a', stamma: true },
      { del: 'b', stamma: false },
      { del: 'b', stamma: true },
    ],
    delar: {
      a: {
        melodi:
          'E4:2 B4:1 A4:1 B4:2 D5:2 | B4:2 A4:1 G4:1 F#4:2 D4:2 | E4:2 B4:1 A4:1 B4:2 E5:2 | ' +
          'D5:1 C#5:1 B4:1 A4:1 B4:4 | E5:2 E5:1 F#5:1 G5:2 F#5:1 E5:1 | ' +
          'D5:2 D5:1 E5:1 F#5:2 D5:2 | E5:1 D5:1 B4:1 A4:1 G4:1 A4:1 B4:1 D5:1 | E4:6 -:2',
        ackord: 'Em D Em Bm Em D A Em',
      },
      b: {
        melodi:
          'G4:3 A4:1 B4:2 G4:2 | A4:3 B4:1 A4:2 F#4:2 | G4:3 A4:1 B4:2 D5:2 | ' +
          'C#5:2 B4:1 A4:1 B4:4 | E5:2 D5:1 B4:1 G4:2 B4:2 | D5:2 B4:1 A4:1 F#4:2 A4:2 | ' +
          'B4:1 A4:1 G4:1 F#4:1 G4:1 A4:1 B4:1 D5:1 | E4:8',
        ackord: 'G D G A Em D G Em',
      },
    },
  },
  {
    namn: 'bana2',
    tempo: 112,
    takt: 6,
    trummor: 'dimma',
    klang: { melodi: 0.125, stamma: 0.5 },
    form: [
      { del: 'a', stamma: false },
      { del: 'a', stamma: true },
      { del: 'b', stamma: false },
      { del: 'b', stamma: true },
      { del: 'a', stamma: true },
    ],
    delar: {
      a: {
        melodi:
          'E4:3 G4:1 F#4:1 E4:1 | B4:3 A#4:1 B4:2 | C5:2 B4:1 A4:1 G4:1 A4:1 | F#4:4 B3:2 | ' +
          'E4:3 G4:1 F#4:1 E4:1 | B4:2 E5:2 D5:2 | C5:1 B4:1 A4:1 G4:1 F#4:1 D#4:1 | E4:5 -:1',
        ackord: 'Em Em Am B Em Em Am Em',
      },
      b: {
        melodi:
          'G4:2 B4:1 E5:3 | D#5:2 E5:1 B4:3 | C5:2 A4:1 E5:3 | D5:1 C5:1 B4:1 F#4:3 | ' +
          'G4:2 B4:1 E5:2 G5:1 | F#5:2 D5:1 A4:3 | C5:1 B4:1 A4:1 B4:1 A4:1 F#4:1 | E4:6',
        ackord: 'Em Em Am B Em D Am Em',
      },
    },
  },
  {
    namn: 'bana3',
    tempo: 152,
    takt: 8,
    trummor: 'marsch',
    klang: { melodi: 0.25, stamma: 0.25 },
    form: [
      { del: 'a', stamma: false },
      { del: 'b', stamma: false },
      { del: 'a', stamma: true },
      { del: 'b', stamma: true },
    ],
    delar: {
      a: {
        melodi:
          'D5:1 A4:1 F#4:1 A4:1 D5:1 E5:1 F#5:2 | E5:1 D5:1 B4:1 G4:1 B4:2 D5:2 | ' +
          'C#5:1 A4:1 E4:1 A4:1 C#5:1 D5:1 E5:2 | D5:1 C#5:1 B4:1 A4:1 F#4:4 | ' +
          'D5:1 A4:1 F#4:1 A4:1 D5:1 E5:1 F#5:2 | G5:1 F#5:1 E5:1 D5:1 B4:2 G5:2 | ' +
          'F#5:1 E5:1 D5:1 C#5:1 E5:1 D5:1 C#5:1 A4:1 | D5:6 -:2',
        ackord: 'D G A D D G A D',
      },
      b: {
        melodi:
          'B4:2 D5:1 F#5:1 B5:2 F#5:2 | A5:1 G5:1 F#5:1 E5:1 D5:2 B4:2 | ' +
          'G4:2 B4:1 D5:1 G5:2 D5:2 | F#5:1 E5:1 D5:1 E5:1 C#5:4 | ' +
          'B4:2 D5:1 F#5:1 B5:2 A5:1 F#5:1 | G5:2 E5:1 G5:1 F#5:2 D5:2 | ' +
          'E5:1 F#5:1 G5:1 E5:1 C#5:1 D5:1 E5:1 C#5:1 | D5:6 -:2',
        ackord: 'Bm Bm G A Bm G A D',
      },
    },
  },
  {
    namn: 'bana4',
    tempo: 132,
    takt: 6,
    trummor: 'vals',
    klang: { melodi: 0.5, stamma: 0.125 },
    form: [
      { del: 'a', stamma: false },
      { del: 'b', stamma: false },
      { del: 'a', stamma: true, oktav: 1 },
      { del: 'b', stamma: true },
    ],
    delar: {
      a: {
        melodi:
          'A4:1 E5:1 C5:1 E5:1 B4:1 E5:1 | A4:1 E5:1 G4:1 E5:1 F4:2 | ' +
          'F4:1 C5:1 A4:1 C5:1 G4:1 C5:1 | E4:3 G#4:1 B4:2 | ' +
          'A4:1 E5:1 C5:1 E5:1 B4:1 E5:1 | A5:2 G5:1 E5:3 | ' +
          'F5:1 E5:1 D5:1 C5:1 B4:1 G#4:1 | A4:5 -:1',
        ackord: 'Am Am F E Am C Dm Am',
      },
      b: {
        melodi:
          'C5:2 D5:1 E5:3 | G5:2 E5:1 D5:3 | C5:2 B4:1 A4:2 C5:1 | B4:4 E4:2 | ' +
          'F5:2 E5:1 D5:2 F5:1 | E5:2 D5:1 C5:3 | B4:1 C5:1 D5:1 F5:1 E5:1 G#4:1 | A4:6',
        ackord: 'C G Am Em Dm Am E Am',
      },
    },
  },
  {
    namn: 'boss',
    tempo: 166,
    takt: 8,
    trummor: 'jakt',
    klang: { melodi: 0.125, stamma: 0.25 },
    form: [
      { del: 'a', stamma: false },
      { del: 'b', stamma: true },
      { del: 'a', stamma: true },
      { del: 'b', stamma: false },
    ],
    delar: {
      a: {
        melodi:
          'D4:1 D4:1 F4:1 D4:1 G#4:1 D4:1 A4:2 | A#4:1 A4:1 G4:1 F4:1 E4:2 C#4:2 | ' +
          'D4:1 D4:1 F4:1 D4:1 G#4:1 D4:1 A4:2 | D5:1 C5:1 A#4:1 A4:1 G#4:2 A4:2 | ' +
          'D5:3 C#5:1 D5:2 F5:2 | E5:2 C5:1 A4:1 C5:4 | ' +
          'A#4:2 A4:1 G4:1 F4:1 E4:1 D4:1 C#4:1 | D4:4 A3:2 C#4:2',
        ackord: 'Dm A Dm A Dm Am Gm A',
      },
      b: {
        melodi:
          'F5:2 E5:1 D5:1 A4:4 | G5:2 F5:1 E5:1 C5:4 | A5:2 G5:1 F5:1 E5:2 F5:2 | ' +
          'E5:2 C#5:2 A4:4 | D5:3 C#5:1 D5:2 F5:2 | E5:2 C5:1 A4:1 C5:4 | ' +
          'A#4:2 A4:1 G4:1 F4:1 E4:1 D4:1 C#4:1 | D4:6 -:2',
        ackord: 'Dm C F A Dm Am Gm A',
      },
    },
  },
];
