# Backlog: Kungen på älgen

Ett vertikalt skrollande actionspel i klassisk 16-bitars stil. Spelaren är en sagokung som rider på en älg. Mellan rundorna uppgraderas kungen och älgen.

Den här filen är både specifikation och arbetslista. Den ska räcka för att bygga hela spelet.

---

## 1. Instruktioner till dig som AI

1. Läs hela filen innan du börjar.
2. Gör uppgifterna i nummerordning. Börja inte på en uppgift förrän de den beror på är klara.
3. Gör en uppgift i taget, med en commit per uppgift. Börja commit-meddelandet med uppgiftens ID, till exempel `K-03: Lägg till hornstöt`.
4. En uppgift är klar först när alla dess krav och punkterna i "Klart betyder" är uppfyllda. Kryssa då i den här i filen.
5. Lämna inga platshållare, TODO-kommentarer eller halvfärdiga funktioner.
6. Lägg inte till funktioner som inte står här. Skriv förslag under "Idéer för senare".
7. Om något är oklart: välj den enklaste lösningen som uppfyller kraven och notera valet under "Beslut".
8. Stanna vid varje **STOPP** och låt ägaren provspela innan du fortsätter.
9. Påstå aldrig att något är testat om du inte har kört det.

### Klart betyder

- `npm run check` (typkontroll, lint och enhetstester) går igenom.
- `npm run build` fungerar.
- Inga fel i webbläsarens konsol.
- All text som spelaren ser är på svenska.
- Nya balansvärden ligger i konfigurationen, inte utspridda i koden.

---

## 2. Publicering

Spelet finns i en enda version: en statisk webbapp på GitHub Pages som körs helt i webbläsaren.

- Adress: `https://<användare>.github.io/kungen-pa-algen/`
- `npm run build` skapar den färdiga sidan i `dist/`.
- Bana 1 laddas först och resten i bakgrunden.
- Spelet går att installera (PWA) och fungerar offline när allt har laddats ner.
- Nya versioner publiceras automatiskt och visas som "Ny version finns" i spelet.
- Spelet får inte vara beroende av CDN eller andra externa adresser.

---

## 3. Teknik

- TypeScript i strikt läge, Phaser (senaste stabila version), Vite.
- `vite-plugin-pwa` för installation och offline. Kontrollera att den är kompatibel med vald Vite-version.
- Vitest för spellogik och Playwright för test i webbläsare.
- WebGL med Canvas som reserv.
- Intern upplösning 240x400 i stående format, utan kantutjämning. Heltalsskalning när det får plats.
- Mål: 60 fps på en vanlig mobil. Rörelse ska bero på tid, inte bildfrekvens.
- Ingen backend, inga konton, ingen spårning.
- Sparning i `localStorage` med prefixet `kungen-pa-algen:`, eftersom alla Pages-projekt på samma konto delar lagring.

### Viktiga fallgropar

- Spelet ligger i en undermapp. Sätt `base` till `/kungen-pa-algen/` och använd inga absoluta sökvägar som börjar med `/`.
- Importera grafik och ljud från `src/`, så att filnamnen får en hash och gamla filer inte ligger kvar i cachen.
- Webbläsare blockerar ljud tills spelaren har klickat eller tryckt.
- `localStorage` kan saknas eller kasta fel. Spelet ska då fungera utan att spara och visa ett kort meddelande.

### Mappstruktur

```text
src/
  main.ts
  config/      balans, banor, fiender, uppgraderingar
  scenes/      Titel, Karta, Spel, Paus, Resultat, Stall
  entities/    spelare, fiender, bossar, projektiler, hinder, mynt
  systems/     kollision, spawn, skroll, ekonomi, ljud, inmatning
  platform/    resursladdare, sparning, pwa
  assets/      genererad grafik och ljud
tools/         skript som genererar grafik och ljud
tests/         enhetstester och webbläsartester
```

---

## 4. Spelspecifikation

### Stil

- Arkadspel från tidigt 90-tal: begränsad palett, tydliga silhuetter, pixeltypsnitt och chiptune.
- Nordisk sagomiljö med humor.
- Kungen har krona, röd mantel och stort skägg. Älgen har ståtliga horn.
- All grafik, musik och alla figurer ska vara egna. Kopiera inget från befintliga spel.
- Typsnittet måste ha å, ä och ö.

### Spelets loop

Titel → Karta → Runda → Resultat → Kungliga stallet → Karta

### Runda

- Banan rullar nedåt medan kungen rider uppåt.
- Spelaren rör sig fritt i de nedre två tredjedelarna av skärmen.
- Kungen kastar spiror framåt automatiskt.
- **Hornstöt:** en kort rusning som krossar hinder och skadar fiender, med återladdning. Spelaren är osårbar under rusningen.
- Fiender och hinder ger mynt. Fiender kan ibland tappa ett föremål.
- När en boss är besegrad fortsätter rundan till nästa bana. Hälsan behålls och fylls på med 30 %.
- När hälsan är slut avslutas rundan. Allt guld behålls.

### Tillfälliga föremål

| Föremål | Effekt |
|---|---|
| Hjärta | Ger 25 hälsa |
| Kantarell | Dubbel kasthastighet i 8 sekunder |
| Mjödhorn | Osårbar i 5 sekunder |
| Guldäpple | Dubbelt guld i 10 sekunder |

### Kontroller

| Handling | Dator | Mobil | Handkontroll |
|---|---|---|---|
| Rörelse | Piltangenter eller WASD | Dra fingret var som helst (relativ rörelse) | Vänster spak eller styrkors |
| Hornstöt | Mellanslag | Knapp på skärmen | Nedre handlingsknappen |
| Paus | P eller Esc | Knapp på skärmen | Start |

Hornstötsknappen ska kunna ligga till höger eller vänster.

### Startvärden

| Värde | Start |
|---|---|
| Hälsa | 100 |
| Skada av fiende | 20 |
| Skada av hinder | 15 |
| Osårbar efter träff | 1,0 s |
| Spirans skada | 10 |
| Tid mellan kast | 450 ms |
| Älgens fart | 132 px/s |
| Hornstötens skada | 40 |
| Hornstötens återladdning | 5,0 s |
| Räckvidd för att plocka mynt | 16 px |

### Uppgraderingar

Varje uppgradering har fem nivåer. Priset är `grundpris × 2,5^(nivå − 1)`, avrundat till jämna femtal. Grundpris 60 ger alltså 60, 150, 375, 940 och 2345.

| Figur | Uppgradering | Effekt per nivå | Grundpris | Syns som |
|---|---|---|---|---|
| Kungen | Spira | +6 skada | 60 | Större spira |
| Kungen | Kastarm | −45 ms mellan kast | 75 | Pansarhandske |
| Kungen | Flerkast | Se nedan | 350 | Extra spiror på ryggen |
| Kungen | Rustning | +20 hälsa | 60 | Läder till guldrustning |
| Kungen | Skattkista | +15 % guld | 90 | Kista bakom sadeln |
| Älgen | Hovar | +10 px/s | 75 | Glänsande hovar |
| Älgen | Horn | +20 skada på hornstöt | 75 | Större horn |
| Älgen | Uthållighet | −0,6 s återladdning | 60 | Prydligt seldon |
| Älgen | Päls | −12 % skada från hinder | 60 | Tjockare päls |
| Älgen | Magnetklocka | +14 px räckvidd | 50 | Klocka runt halsen |

Flerkast: nivå 1 ger 2 spiror, nivå 2 ger 3, nivå 3 ger 3 med bredare spridning och +20 % skada, nivå 4 ger 4 och nivå 5 ger 5.

### Banor

Varje bana tar cirka 2 minuter plus boss.

| # | Bana | Unik mekanik | Fiender | Boss | Guld |
|---|---|---|---|---|---|
| 1 | Granskogen | Stockar krossas med hornstöt | Vargar, rövare | Rövarhövdingen | x1,00 |
| 2 | Dimmiga myren | Gyttja sänker farten, dimma begränsar sikten | Näcken, irrbloss | Myrkäringen | x1,25 |
| 3 | Vilda forsen | Älgen simmar, strömmen drar i sidled | Jättegäddor, flodtroll | Sjöormen | x1,50 |
| 4 | Frusna sjön | Hal is, vakar som öppnas | Istroll, arga svanar | Isdraken | x1,75 |
| 5 | Övergivna gruvan | Mörker med ljuskägla, skenande gruvvagnar | Fladdermöss, gruvtroll | Gruvjätten | x2,00 |
| 6 | Norrskensfjället | Vindbyar, laviner | Snöandar, örnar | Stormörnen | x2,25 |
| 7 | Trollberget | Lavasprickor, stenras | Troll, häxor | Trolldrottningen | x2,50 |
| 8 | Den stulna borgen | Fällor, murar | Förtrollade riddare, katapulter | Trollkungen (tre faser) | x2,75 |

### Balansmål

- En nybörjares första runda tar 1–2 minuter och ger minst 60 guld.
- Första bossen klaras efter cirka 3–5 rundor.
- Farliga attacker syns minst 0,6 sekunder i förväg.
- Det ska alltid finnas en säker väg genom hinder och attacker.

Siffrorna ovan är startvärden. De får justeras för att nå målen.

---

## 5. Uppgifter

### Etapp A: Grund

- [x] **A-01 Skapa projektet**
  - TypeScript, Phaser, Vite, Vitest, Playwright, ESLint och Prettier.
  - Kommandon: `dev`, `check`, `test:e2e`, `build`.
  - En tom Phaser-scen i 240x400 visas och skalas rätt på dator och mobil.
- [x] **A-02 Bygge för GitHub Pages** (beror på A-01)
  - `npm run build` skapar en statisk sida i `dist/` som fungerar under `/kungen-pa-algen/`.
- [x] **A-03 Resursladdare** (beror på A-02)
  - Laddar bilder, atlaser och ljud i grupper, en per bana, med Phasers inbyggda laddare.
  - En testbild och ett testljud fungerar i den byggda versionen.
- [x] **A-04 Sparning** (beror på A-01)
  - Sparar guld, uppgraderingar, upplåsta banor, rekord och inställningar.
  - Datan har versionsnummer och kan migreras. Trasig data får inte krascha spelet.
  - Enhetstester för normal data, trasig data och saknad lagring.
- [x] **A-05 Webbläsartester** (beror på A-03)
  - Playwright startar den byggda versionen under `/kungen-pa-algen/`.
  - Testet misslyckas vid konsolfel, saknade filer eller anrop till externa adresser.
- [x] **A-06 Automatisk publicering** (beror på A-05)
  - GitHub Actions kör `check`, `build` och `test:e2e` vid varje push till `main`.
  - Publicerar till GitHub Pages bara om allt går igenom.

### Etapp B: Kärnspel

Använd enkel tillfällig grafik här. Den byts ut i etapp D.

- [x] **B-01 Inmatning** (beror på A-01)
  - Tangentbord, pekskärm och handkontroll enligt tabellen.
  - Sidan skrollar eller zoomar inte när man spelar på mobil.
- [x] **B-02 Skroll och rörelse** (beror på B-01)
  - Sömlös bakgrund i flera lager. Spelaren stannar inom sitt område.
- [x] **B-03 Kast och projektiler** (beror på B-02)
  - Automatiska kast med object pooling.
- [x] **B-04 Hornstöt** (beror på B-02)
  - Rusning, skada, osårbarhet, återladdning och mätare.
- [x] **B-05 Fiender och hinder** (beror på B-03, B-04)
  - Datadrivna definitioner. En ny fiende med befintligt beteende kan läggas till enbart i konfigurationen.
- [x] **B-06 Hälsa, skada och död** (beror på B-05)
  - Träffområdet är något mindre än figuren. Osårbarhet syns som blinkning.
- [x] **B-07 Mynt och föremål** (beror på B-05)
  - Mynt dras till spelaren inom räckvidden. Alla fyra föremål fungerar.
- [x] **B-08 Banmotor** (beror på B-05)
  - Banor beskrivs som data: vågor, hinder, längd, mekanik och boss.
  - Test som kontrollerar att alla banors data är giltig.

### Etapp C: Spelets loop

- [x] **C-01 Titelskärm och paus** (beror på B-06)
  - Spelet pausas automatiskt när fliken göms.
- [x] **C-02 Resultatskärm** (beror på B-07)
  - Visar sträcka, besegrade fiender, guld och rekord. Guldet sparas direkt.
- [x] **C-03 Uppgraderingslogik** (beror på A-04)
  - Ren logik utan Phaser. Enhetstester för pris, effekt, maxnivå och för lite guld.
- [x] **C-04 Kungliga stallet** (beror på C-02, C-03)
  - Visar nivå, pris, nuvarande effekt och nästa effekt.
  - Köp sparas direkt. En uppgradering kan inte köpas två gånger av misstag.
  - Kan styras med tangentbord, pekskärm och handkontroll.
- [x] **C-05 Bankarta** (beror på B-08, A-04)
  - Alla åtta banor syns och låsta banor är markerade. En besegrad boss låser upp nästa bana.
  - Rundan kan startas på en valfri upplåst bana.
  - Banor som inte är byggda än visas som "Kommer snart".
- [x] **C-06 Inställningar** (beror på C-01)
  - Musik, ljudeffekter, skärmskakning och hornstötsknappens sida.
  - Export och import av sparad data som textkod. Ogiltig kod ändrar ingenting.
  - Nollställning med bekräftelsefråga.

### Etapp D: Bana 1 helt färdig

- [x] **D-01 Grafikverktyg** (beror på A-03)
  - Skript som skapar sprite-atlaser och typsnitt med å, ä och ö.
- [x] **D-02 Kungen och älgen** (beror på D-01)
  - Animationer för ritt, kast, hornstöt, träff och död.
- [x] **D-03 Synliga uppgraderingar** (beror på D-02, C-04)
  - Alla tio uppgraderingar syns på figurerna, i spelet och i stallet.
- [x] **D-04 Granskogen** (beror på D-01, B-08)
  - Egen grafik, vargar, rövare och stockar.
- [x] **D-05 Rövarhövdingen** (beror på D-04)
  - Minst tre attackmönster med tydlig förvarning, samt hälsomätare.
- [x] **D-06 Ljud** (beror på A-03)
  - Musik för titel, stall, bana 1 och boss. Ljud för kast, träff, mynt, hornstöt, köp och död.
- [x] **D-07 Känsla** (beror på D-04)
  - Partiklar, träffblinkningar, damm från hovarna och lätt skärmskakning som går att stänga av.
- [x] **D-08 Balans** (beror på D-03, D-05)
  - Balansmålen i avsnitt 4 är kontrollerade så långt det går med simulering och provkörning.
- [x] **D-09 Test av hela loopen** (beror på D-08)
  - Playwright kör titel → karta → runda → död → resultat → köp → ny runda.
  - Ett testläge får korta rundan, men ska inte finnas i den publicerade versionen.

**STOPP 1:** Publicera. Ägaren provspelar på dator och mobil och ger synpunkter på fart, svårighet och kontroller.

- 2026-12-22: Ägaren provspelade. Älgen kändes lite långsam, bossen klarades på andra försöket, ljudet är okej. Farten höjdes från 110 till 132 px/s och Rövarhövdingen blev tåligare och attackerar oftare.
- 2026-12-22: Farten är bra. Ägaren klarade bana 1 på första försöket utan uppgraderingar, så banans andra halva och Rövarhövdingen gjordes svårare.
- 2026-12-22: Klarade bana 1 på andra försöket. Flerkast var alldeles för starkt för priset, så grundpriset höjdes från 100 till 300.
- 2026-12-22: Fiender gick att skjuta innan de hade börjat agera. I mätning dog 50–70 % av fienderna på bana 1 så. Nu rusar de in, kan inte träffas av spiror på vägen in, varnar direkt och väjer undan.

### Etapp E: PWA

- [x] **E-01 Installerbar** (beror på A-06)
  - Manifest, ikoner, helskärm och stående läge.
- [x] **E-02 Offline** (beror på E-01)
  - Service worker sparar hela spelet.
  - Test: ladda spelet, stäng av nätverket, ladda om och spela.
- [x] **E-03 Uppdateringar** (beror på E-02)
  - "Ny version finns" visas i titel eller karta, aldrig mitt i en runda. Sparad data påverkas inte.
- [x] **E-04 Laddning i bakgrunden** (beror på A-03)
  - Bana 1 laddas först. En laddningsskärm visas om nästa bana inte är klar.
  - Misslyckad laddning visar "Försök igen".

### Etapp F: Fler banor

Varje bana kräver egen grafik, egen musik, två fiendetyper, sin unika mekanik, en boss med minst tre attackmönster och ett webbläsartest.

- [x] **F-01 Dimmiga myren och Myrkäringen** (beror på D-09)
- [x] **F-02 Vilda forsen och Sjöormen** (beror på F-01)
- [x] **F-03 Frusna sjön och Isdraken** (beror på F-02)

**STOPP 2:** Ägaren provspelar bana 1–4.

- 2026-12-22: Uppgraderingarna var för billiga. Spira, rustning, skattkista och magnetklocka var på högsta nivån, men bana 2 var ändå inte klarad. En simulerad spelare som köper samma saker behövde i mitten 13 rundor på bana 2. Alla priser höjdes, spiran ger mer skada per nivå och bana 1–4 gjordes lättare.

- [ ] **F-04 Övergivna gruvan och Gruvjätten** (beror på F-03)
- [ ] **F-05 Norrskensfjället och Stormörnen** (beror på F-04)
- [ ] **F-06 Trollberget och Trolldrottningen** (beror på F-05)
- [ ] **F-07 Den stulna borgen och Trollkungen** (beror på F-06)
  - Slutboss i tre faser, följt av en kort slutscen.
- [ ] **F-08 Kungligt läge** (beror på F-07)
  - Låses upp när Trollkungen är besegrad. Fiender får dubbel hälsa och 25 % högre fart. Guldet dubblas.

### Etapp G: Färdigställande

- [ ] **G-01 Slutbalans** (beror på F-08)
  - Ingen uppgradering är värdelös eller nödvändig. Priser och guld är rimliga genom hela spelet.
- [ ] **G-02 Prestanda** (beror på F-08)
  - Mät på alla banor med många objekt. Minnet växer inte runda för runda.
- [ ] **G-03 Tillgänglighet** (beror på F-08)
  - Viktig information visas inte enbart med färg. Text är läsbar på en liten mobil. Inga snabba helskärmsblinkningar.
- [ ] **G-04 README** (beror på G-01)
  - Hur man spelar, utvecklar, bygger, publicerar och lägger till en bana.
- [ ] **G-05 Version 1.0** (beror på alla ovan)
  - Alla tester går igenom. Skapa en GitHub-release.

**STOPP 3:** Ägaren godkänner version 1.0.

---

## 6. Det här gör ägaren

- [ ] Skapa repot `kungen-pa-algen`. Med GitHub Free måste det vara publikt för att Pages ska fungera.
- [ ] Välj **GitHub Actions** under Settings → Pages.
- [ ] Provspela vid varje STOPP.

---

## 7. Idéer för senare

Bygg inte detta utan att ägaren ber om det.

- Gemensam topplista (kräver en extern tjänst)
- Synkning mellan enheter (kräver en extern tjänst)
- Dagens utmaning
- Fler riddjur

---

## 8. Beslut

Notera egna val här: datum, val och skäl.

| Datum | Val | Skäl |
|---|---|---|
| 2026-12-22 | TypeScript 6.0 i stället för 7 | typescript-eslint stöder inte version 7 än. |
| 2026-12-22 | Heltalsskalning räknas i skärmens verkliga pixlar. På täta mobilskärmar fylls bredden även med decimaler. | Annars blir spelytan mycket mindre än skärmen på många mobiler. |
| 2026-12-22 | All spellogik ligger i `World`, utan Phaser | Gör att rundor kan testas och simuleras utan webbläsare. |
| 2026-12-22 | Spiror flyger över hinder. Bara hornstöten krossar dem. | Ger hornstöten en egen uppgift, som i banans unika mekanik. |
| 2026-12-22 | Flerkast nivå 4 och 5 behåller nivå 3:s +20 % skada | En uppgradering ska aldrig göra spelaren svagare. |
| 2026-12-22 | När nästa bana inte är byggd slutar rundan med seger efter bossen | Enklaste lösningen tills bana 2 finns. |
| 2026-12-22 | Nollställning behåller inställningarna för ljud, skakning och hornknapp | De hör till enheten och inte till framstegen. |
| 2026-12-22 | Figuren byggs av lager som läggs ihop till en bild när rundan startar | Alla kombinationer av tio uppgraderingar syns utan att spelet blir långsammare. |
| 2026-12-22 | Granskogen har även stubbar som hinder | Omväxling med samma regler som stockarna. |
| 2026-12-22 | Musiken är MP3 och ljudeffekterna WAV, skapade av `npm run ljud` | Fungerar i alla webbläsare. Låtarna repeteras utan hörbar skarv enligt mätning. |
| 2026-12-22 | Vargens och rövarens hälsa, guld och varningstid är justerade i simulering | Balansmålen nås i `npm run balans`. Riktig provspelning återstår vid STOPP 1. |
| 2026-12-22 | Testläget byggs separat till `dist-test/` | Då kan det aldrig hamna i den publicerade versionen. |
| 2026-12-22 | Rövarhövdingen har 1100 i hälsa och kortare pauser | Ägaren klarade honom på andra försöket, och målet är 3–5 rundor. |
| 2026-12-22 | Appen heter "Älgkungen" under ikonen på hemskärmen | Hela namnet får inte plats. |
| 2026-12-22 | En ny version tas i bruk först när spelaren trycker på "Ny version finns" eller startar om spelet | Då avbryts aldrig en runda. |
| 2026-12-22 | Rövarhövdingen har 2800 i hälsa. Under 70 % blir han arg: tre knivomgångar, tre rusningar och fem stockrader. | Ägaren klarade honom utan uppgraderingar. En simulerad expert gör nu det i högst 15 % av försöken, och det kontrolleras i ett test. |
| 2026-12-22 | Bossen attackerar inte medan andra fiender är kvar på skärmen | Annars kan älgen bli instängd utan säker väg. |
| 2026-12-22 | Balansmålet på 3–5 rundor gäller en nybörjare som köper klokt | Med dyrare flerkast behöver den som köper på måfå någon runda till. |
| 2026-12-22 | Näcken dyker upp ur vattnet, spelar en solfjäder av noter och dyker igen. Irrblossen följer efter älgen en stund. | Två fiender som rör sig på helt olika sätt och samspelar med gyttjan. |
| 2026-12-22 | Dimman har ett klart område runt älgen, och varningar syns alltid ovanpå | Sikten begränsas utan att attacker blir orättvisa. |
| 2026-12-22 | Hornstöten bromsas inte av gyttja | Ger spelaren ett sätt att ta sig loss. |
| 2026-12-22 | Alla bossar delar bossmusik, men varje bana har egen musik | Enklaste lösningen. Bossarna kan få egen musik senare om ägaren vill. |
| 2026-12-22 | Spiror träffar inte fiender som är på väg in på skärmen (under en sekund). Hornstöten gör det. | Alla fiender ska hinna agera, även när spelaren är stark. |
| 2026-12-22 | Bossen kommer in först när alla andra fiender är borta | Annars stod den still och gick att skjuta gratis. |
| 2026-12-22 | Strömmen är alltid högst halva älgens startfart, och pilar och skum visar åt vilket håll den drar | Spelaren ska kunna stå emot och förstå vad som händer. |
| 2026-12-22 | Sjöormens stjärt sveper tvärs över skärmen på markerade höjder | Första attacken som kräver att man flyttar sig uppåt eller nedåt. |
| 2026-12-22 | Fiender på senare banor ger mindre guld var för sig än på bana 1 | Annars är alla uppgraderingar köpta redan på bana 3 av 8. Banans guldbonus gäller fortfarande. |
| 2026-12-22 | På isen tar det 0,4 sekunder att få upp fart eller stanna. Bättre hovar ger även snabbare acceleration. | Halt nog att märkas men fortfarande styrbart, även med fingret. |
| 2026-12-22 | Vakar syns som sprickor och öppnas alltid ovanför området där älgen kan vara | Isen brister aldrig under spelaren utan förvarning. |
| 2026-12-22 | Svanens och istrollets väg prickas ut medan de varnar | De rör sig i bågar och studsar, och deras väg gick annars inte att förutse. |
| 2026-12-22 | Isdrakens stråle är långsammare än älgen och lämnar alltid en säker remsa | Det ska finnas en väg undan även för den som står i ett hörn. |
| 2026-12-22 | Fiendernas och bossarnas värden på bana 2–4 är satta med simulering. På bana 4 räcker två rundor för en nybörjare. | Mer hälsa gjorde striden mot Isdraken lång utan att bli roligare. |
| 2026-12-22 | Priserna stiger 2,5 gånger per nivå i stället för 2, och grundpriserna är högre. Allt kostar tillsammans ungefär tre gånger så mycket. | Ägaren nådde högsta nivån på fyra uppgraderingar redan på bana 2. |
| 2026-12-22 | Spiran ger +6 skada per nivå i stället för +4 | Den som satsade på spiran men inte på kastarm eller flerkast gjorde för lite skada för att hinna besegra bossarna. |
| 2026-12-22 | Balanstesterna spelar även med ägarens val av uppgraderingar | Förut köpte testspelaren alltid det som ger mest skada, och då syntes inte att andra körde fast. |
| 2026-12-22 | Köpta uppgraderingar behålls när priserna ändras | Sparade framsteg ska aldrig försvinna. |
