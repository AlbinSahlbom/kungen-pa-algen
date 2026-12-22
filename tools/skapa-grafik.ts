import { mkdirSync } from 'node:fs';
import { sparaAtlas } from './atlas.ts';
import { foremal } from './foremal.ts';
import { sparaTypsnitt } from './typsnitt.ts';

const UT = 'src/assets/genererat';
mkdirSync(UT, { recursive: true });

sparaTypsnitt(UT);
sparaAtlas(`${UT}/grund`, new Map([...foremal()]), 256);
console.log('Grafiken är skapad.');
