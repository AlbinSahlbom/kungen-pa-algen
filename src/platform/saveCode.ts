import { readSave, type SaveData } from './saveData';

const PREFIX = 'ALG1';

/** Kontrollsumma (FNV-1a) som avslöjar felskrivna och avklippta koder. */
function checksum(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

/** Gör om sparad data till en kod som går att klistra in någon annanstans. */
export function exportCode(save: SaveData): string {
  const body = btoa(JSON.stringify(save));
  return `${PREFIX}-${body}-${checksum(body)}`;
}

/** Läser en kod. Ger null om den är ogiltig på något sätt. */
export function importCode(code: string): SaveData | null {
  const [prefix, body, sum, ...rest] = code.replace(/\s+/g, '').split('-');
  if (prefix !== PREFIX || !body || rest.length > 0 || sum !== checksum(body)) return null;
  try {
    return readSave(JSON.parse(atob(body)));
  } catch {
    return null;
  }
}
