import { mkdirSync } from 'node:fs';
import { HOLE } from '../src/config/ice.ts';
import { sparaAtlas } from './atlas.ts';
import { effekter } from './effekter.ts';
import { foremal } from './foremal.ts';
import { forsenBakgrund, forsenFigurer, simskum } from './forsen.ts';
import { granskogenBakgrund, granskogenFigurer } from './granskogen.ts';
import { hjalte } from './hjalte.ts';
import { sparaIkoner } from './ikoner.ts';
import { myrenBakgrund, myrenFigurer } from './myren.ts';
import { portratt } from './portratt.ts';
import { rovarhovding } from './rovarhovding.ts';
import { scener } from './scener.ts';
import { sjonBakgrund, sjonFigurer } from './sjon.ts';
import { sparaTypsnitt } from './typsnitt.ts';

const UT = 'src/assets/genererat';
mkdirSync(UT, { recursive: true });

sparaTypsnitt(UT);
const simlager = [0, 1].map((ruta) => [`hjalte/skum/${ruta}`, simskum(ruta)] as const);
sparaAtlas(
  `${UT}/grund`,
  new Map([...foremal(), ...effekter(), ...hjalte(), ...simlager, ...portratt()]),
  1024,
);
sparaAtlas(`${UT}/bana1`, new Map([...granskogenFigurer(), ...rovarhovding()]), 256);
sparaAtlas(`${UT}/bana2`, myrenFigurer(), 512);
sparaAtlas(`${UT}/bana3`, forsenFigurer(), 512);
sparaAtlas(`${UT}/bana4`, sjonFigurer(HOLE.sizes), 512);
for (const [namn, bild] of sjonBakgrund()) bild.save(`${UT}/bana4-${namn}.png`);
for (const [namn, bild] of forsenBakgrund()) bild.save(`${UT}/bana3-${namn}.png`);
for (const [namn, bild] of myrenBakgrund()) bild.save(`${UT}/bana2-${namn}.png`);
for (const [namn, bild] of granskogenBakgrund()) bild.save(`${UT}/bana1-${namn}.png`);
for (const [namn, bild] of scener()) bild.save(`${UT}/${namn}.png`);
mkdirSync('public', { recursive: true });
sparaIkoner('public');
console.log('Grafiken är skapad.');
