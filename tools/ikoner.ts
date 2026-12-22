import { portraitLayers } from '../src/scenes/hjalte/lager.ts';
import type { UpgradeLevels } from '../src/config/upgrades.ts';
import { PALETT } from './farger.ts';
import { Bild } from './png.ts';
import { portratt } from './portratt.ts';
import { Duk } from './rita.ts';

/**
 * Ikonens motiv: kungens och älgens huvuden mot en måne. En större ruta ger mer luft
 * runt motivet men samma storlek på figurerna.
 */
function motiv(ruta: number): Duk {
  const luft = (ruta - 96) / 2;
  const d = new Duk(ruta, ruta);
  d.ruta(0, 0, ruta, ruta, 't');
  d.oval(ruta / 2, ruta / 2 - 2, 38, 38, ['u', 'u', 'v', 'v']);
  const levels = {
    spira: 2,
    kastarm: 0,
    flerkast: 0,
    rustning: 0,
    skattkista: 0,
    hovar: 0,
    horn: 1,
    uthallighet: 0,
    pals: 0,
    magnetklocka: 0,
  } satisfies UpgradeLevels;
  const bilder = portratt();
  const figur = new Duk(144, 116);
  for (const { bild, dx, dy } of portraitLayers(levels, 0)) {
    const lager = bilder.get(bild);
    if (!lager) throw new Error(`Lagret ${bild} saknas.`);
    figur.klistra(lager, dx, dy);
  }
  for (let y = 0; y < 68; y++) {
    for (let x = 0; x < figur.w; x++) {
      if (!figur.filled(x, y)) continue;
      const px = x - 40 + luft;
      const py = y + 16 + luft;
      if (px < 0 || px >= ruta || py >= ruta) continue;
      const i = (y * figur.w + x) * 4;
      d.data.set(figur.data.subarray(i, i + 4), (py * ruta + px) * 4);
    }
  }
  const mark = 84 + luft;
  d.ruta(0, mark, ruta, ruta - mark, 'u').ruta(0, mark - 1, ruta, 1, 'k');
  return d;
}

/** Förstorar med hela pixlar och fyller ut med bakgrundsfärgen runt om. */
function ikon(kalla: Bild, storlek: number): Bild {
  const skala = Math.ceil(storlek / kalla.w);
  const av = Math.floor((kalla.w * skala - storlek) / 2);
  const ut = new Bild(storlek, storlek);
  for (let y = 0; y < storlek; y++) {
    for (let x = 0; x < storlek; x++) {
      ut.set(x, y, PALETT.t);
      const i = (Math.floor((y + av) / skala) * kalla.w + Math.floor((x + av) / skala)) * 4;
      ut.data.set(kalla.data.subarray(i, i + 4), (y * storlek + x) * 4);
    }
  }
  return ut;
}

/** Ikonerna ligger i `public/`, eftersom de behöver fasta namn. */
export function sparaIkoner(mapp: string): void {
  const kalla = motiv(96);
  for (const storlek of [180, 192, 512]) ikon(kalla, storlek).save(`${mapp}/ikon-${storlek}.png`);
  // Android skär ut en cirkel ur den här, så motivet behöver mer luft runt sig.
  ikon(motiv(128), 512).save(`${mapp}/ikon-maskerbar-512.png`);
}
