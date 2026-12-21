import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync('src/utils/analytics.ts','utf8').replaceAll('import.meta.env','globalThis.testEnv');
const { outputText } = ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}});
globalThis.testEnv = { VITE_GA_MEASUREMENT_ID: 'G-TESTONLY' };
let consent;
globalThis.window = Object.assign(new EventTarget(), {
  location: { hostname: 'site.example' },
  localStorage: { getItem: () => consent, setItem: (_, v) => {consent = v;} },
});
let tags = 0;
globalThis.document = { createElement:()=>({}), head:{appendChild:()=>tags++} };
const {trackEvent,observeView,setAnalyticsConsent} = await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
const leave = observeView(()=>trackEvent('page_view',{page_path:'/old'}));
leave();
trackEvent('studio_opened',{},'studio');
observeView(()=>trackEvent('page_view',{page_path:'/studio'}));
observeView(()=>trackEvent('studio_opened',{},'studio'));
setAnalyticsConsent('denied');
assert.equal(tags,0);
assert.equal(window.dataLayer,undefined);
setAnalyticsConsent('granted');
setAnalyticsConsent('granted');
trackEvent('studio_opened',{},'studio');
assert.equal(tags,1);
assert.deepEqual(window.dataLayer.slice(2).map(a=>Array.from(a)),[
  ['event','page_view',{page_path:'/studio'}],['event','studio_opened',{}]
]);
assert.equal(Object.prototype.toString.call(window.dataLayer[0]),'[object Arguments]');
console.log('Consent, current route and duplicate suppression passed');
