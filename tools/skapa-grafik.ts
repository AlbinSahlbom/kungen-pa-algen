import { mkdirSync } from 'node:fs';
import { sparaAtlas } from './atlas.ts';
import { foremal } from './foremal.ts';
import { hjalte } from './hjalte.ts';
import { portratt } from './portratt.ts';
import { sparaTypsnitt } from './typsnitt.ts';

const UT = 'src/assets/genererat';
mkdirSync(UT, { recursive: true });

sparaTypsnitt(UT);
sparaAtlas(`${UT}/grund`, new Map([...foremal(), ...hjalte(), ...portratt()]), 1024);
console.log('Grafiken är skapad.');
