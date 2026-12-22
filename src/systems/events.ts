/** Det som händer i världen och som scenen kan visa eller låta. */
export type GameEventType =
  | 'kast'
  | 'hornstöt'
  | 'varning'
  | 'skott'
  | 'fiendeträff'
  | 'fiendeDöd'
  | 'kross'
  | 'spelareTräff'
  | 'spelareDöd'
  | 'mynt'
  | 'föremål'
  | 'bossKommer'
  | 'bossTräff'
  | 'bossDöd'
  | 'nyBana'
  | 'gyttja'
  | 'plask'
  | 'isbrott';

export interface GameEvent {
  type: GameEventType;
  x: number;
  y: number;
  /** Vilken bild händelsen gäller, om någon. */
  sprite?: string;
  /** Storlek på det som visas, till exempel mängden guld. */
  amount?: number;
}
