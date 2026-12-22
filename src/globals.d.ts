/** Sant bara i bygget för webbläsartester. Sätts i vite.config.ts. */
declare const __TESTLAGE__: boolean;

interface Window {
  /** Spelvärlden, bara i testläget. */
  testlageVarld?: import('./systems/world').World;
}
