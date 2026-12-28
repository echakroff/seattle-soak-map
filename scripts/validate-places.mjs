// Checks site/data/places.json. Run with: npm run validate
import { readFileSync } from 'node:fs';

const places = JSON.parse(readFileSync(new URL('../site/data/places.json', import.meta.url)));
const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8');

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const CATEGORIES = ['sauna', 'bathhouse', 'pool', 'beach', 'hotel', 'boat', 'gym'];
const ACCESS = ['all-genders', 'women-only', 'men-only', 'separate-areas', 'private', 'unknown'];
const STATUS = ['open', 'off-season', 'closed', 'coming-soon'];
const PIN_SOURCES = ['nad', 'overture', 'google', 'estimate'];
const MAX_DRIVE = 60;
const time = /^([01]\d|2[0-4]):[0-5]\d$/;

const errors = [];
const ids = new Set();
for (const p of places) {
  const fail = (m) => errors.push(`${p.id ?? p.name}: ${m}`);
  for (const k of ['id', 'name', 'category', 'area', 'address', 'priceText', 'access', 'swimwear', 'notes', 'lastChecked', 'status']) {
    if (typeof p[k] !== 'string' || !p[k]) fail(`missing ${k}`);
  }
  if (!/^[a-z0-9-]+$/.test(p.id)) fail('id must be lowercase letters, digits and hyphens');
  if (ids.has(p.id)) fail('duplicate id');
  ids.add(p.id);
  if (!CATEGORIES.includes(p.category)) fail(`unknown category ${p.category}`);
  if (!ACCESS.includes(p.access)) fail(`unknown access ${p.access}`);
  if (!STATUS.includes(p.status)) fail(`unknown status ${p.status}`);
  if (!(p.lat > 46.9 && p.lat < 48.3 && p.lng > -123.1 && p.lng < -121.4)) fail('coordinates are outside the map');
  if (!PIN_SOURCES.includes(p.pinSource)) fail(`unknown pinSource ${p.pinSource}`);
  if (!(p.driveMinutes > 0 && p.driveMinutes <= MAX_DRIVE)) fail(`driveMinutes must be 1 to ${MAX_DRIVE}`);
  if (p.price !== null && !(typeof p.price === 'number' && p.price >= 0)) fail('price must be a number or null');
  if (!p.hours === !p.hoursText) fail('needs exactly one of hours or hoursText');
  for (const d of p.hours ? DAYS : []) {
    const h = p.hours[d];
    if (h === undefined) fail(`hours is missing ${d}`);
    else if (h && !(h.length === 2 && h.every((x) => time.test(x)) && h[0] < h[1])) fail(`bad hours for ${d}`);
  }
  if (!app.includes(`'${p.area}'`)) fail(`area "${p.area}" has no checkbox in app.js`);
  for (const t of p.tags) if (!app.includes(`['${t}',`)) fail(`tag "${t}" has no checkbox in app.js`);
  if (p.url && !/^https?:\/\//.test(p.url)) fail('url must start with http');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.lastChecked)) fail('lastChecked must be YYYY-MM-DD');
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${places.length} places are valid`);
