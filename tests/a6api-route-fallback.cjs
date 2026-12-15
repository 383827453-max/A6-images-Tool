const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "renderer", "index.html"), "utf8");
const mainSource = fs.readFileSync(path.join(root, "electron", "main.cjs"), "utf8");
const inlineScript = html.match(/<script>\s*"use strict";([\s\S]*?)<\/script>/);
assert.ok(inlineScript, "main inline renderer script must exist");
assert.doesNotThrow(() => new Function(`"use strict";${inlineScript[1]}`));

assert.match(html, /const DEFAULT_BASE_URL = "https:\/\/www\.a6api\.cc\.cd\/v1"/);
assert.match(html, /const DEFAULT_FALLBACK_BASE_URL = "https:\/\/www\.a6api\.cc\.cd\/v1"/);
if (html.includes("DEFAULT_PAGES_BASE_URL")) {
  assert.match(html, /const DEFAULT_PAGES_BASE_URL = "https:\/\/www\.a6api\.cc\.cd\/v1"/);
  assert.match(html, /const DEFAULT_A6API_BASE_URLS = Object\.freeze\(\[DEFAULT_BASE_URL, DEFAULT_FALLBACK_BASE_URL, DEFAULT_PAGES_BASE_URL\]\)/);
} else {
  // Public builds may intentionally omit the optional Pages route.
  assert.match(html, /const DEFAULT_A6API_BASE_URLS = Object\.freeze\(\[DEFAULT_BASE_URL, DEFAULT_FALLBACK_BASE_URL\]\)/);
}
assert.match(html, /let pinnedDefaultBaseUrl = DEFAULT_BASE_URL/);
assert.match(html, /displayedValue === DEFAULT_BASE_URL_LABEL \? pinnedDefaultBaseUrl : displayedValue/);
if (html.includes("DEFAULT_PAGES_BASE_URL")) {
  assert.match(html, /async function selectAndPinInitialA6apiRoute\(apiKey\)/);
  assert.match(html, /for \(let index = 0; index < DEFAULT_A6API_BASE_URLS\.length; index \+= 1\)/);
  assert.match(html, /const candidate = DEFAULT_A6API_BASE_URLS\[index\]/);
  assert.match(html, /await probeA6apiConnectionRoute\(candidate, apiKey\)/);
  assert.match(html, /setBaseUrlValue\(candidate\)/);
  assert.match(html, /if \(!canTryFallbackRoute\(result\)\)/);
} else {
  assert.match(html, /async function selectAndPinInitialA6apiRoute\(apiKey\)/);
  assert.match(html, /const primary = await probeA6apiConnectionRoute\(DEFAULT_BASE_URL, apiKey\)/);
  assert.match(html, /const fallback = await probeA6apiConnectionRoute\(DEFAULT_FALLBACK_BASE_URL, apiKey\)/);
}
assert.match(html, /state\.connectionRouteLocked && state\.storedApiKey === apiKey/);
assert.match(html, /async function networkRequest\(url, options = \{\}\) \{\s*return networkRequestOnce\(url, options\);\s*\}/);
assert.match(html, /return `\$\{normalizeBaseUrl\(configuredBaseUrl\)\}\/v1\/\$\{path\.replace/);
assert.doesNotMatch(html, /activeDefaultBaseUrl|defaultBaseUrlRouteResolved|resolveDefaultA6apiRoute|replaceDefaultA6apiRequestBase|useFallbackA6apiRoute/);

assert.match(html, /async function saveSettingsAndClose\(\)/);
assert.match(html, /await ensureConnectionRouteLocked\(\)/);
assert.match(html, /await persistCredentialsToDirectory\(\)/);
assert.match(html, /elements\.settingsClose\.addEventListener\("click", requestConfigDrawerClose\)/);
assert.match(html, /elements\.configBackdrop\.addEventListener\("click", requestConfigDrawerClose\)/);
assert.doesNotMatch(html, /control\.addEventListener\("change", \(\) => \{\s*if \(getCredentialMode\(\) === "persistent"\) persistCredentialsToDirectory\(\)/);
assert.match(html, /\.preview-details::\-webkit-scrollbar\s*\{\s*display: none/);
assert.match(html, /\.preview-details\s*\{[^}]*scrollbar-width: none/s);

assert.match(mainSource, /const A6API_PRIMARY_BASE_URL = "https:\/\/www\.a6api\.cc\.cd\/v1"/);
assert.match(mainSource, /const A6API_FALLBACK_BASE_URL = "https:\/\/www\.a6api\.cc\.cd\/v1"/);
if (mainSource.includes("A6API_PAGES_BASE_URL")) {
  assert.match(mainSource, /const A6API_PAGES_BASE_URL = "https:\/\/www\.a6api\.cc\.cd\/v1"/);
  assert.match(mainSource, /const A6API_BASE_URLS = new Set\(\[A6API_PRIMARY_BASE_URL, A6API_FALLBACK_BASE_URL, A6API_PAGES_BASE_URL\]\.map/);
} else {
  assert.match(mainSource, /const A6API_BASE_URLS = new Set\(\[A6API_PRIMARY_BASE_URL, A6API_FALLBACK_BASE_URL\]\.map/);
}
assert.doesNotMatch(mainSource, /const candidates = isDefaultA6apiUrl|A6API_ROUTE_FAILURE_STATUSES/);
assert.match(mainSource, /fetch\(`\$\{baseUrl\}\/models`/);

process.stdout.write("A6API pinned route, default route list, and settings auto-save tests passed\n");
