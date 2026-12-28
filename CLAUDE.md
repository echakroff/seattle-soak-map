# Seattle soak map

Static site in `site/`, no build step. See `README.md` for the file layout.

## Commands

- `npm run dev`: serve at http://127.0.0.1:5173
- `npm run validate`: check `places.json`
- `npm test`: validate, then run the browser tests. Run before every commit

## Scope

Places within about one hour's drive of downtown Seattle (`driveMinutes` up to 60). Farther places, including the natural hot springs, were removed on purpose.

## Place data

- Never invent a price, hour, rule or feature. Look it up on the venue's own site first.
- Unknown price: `"price": null`, with `priceText` saying where to ask. Old price: say so in `priceText`, such as "About $50 (older price)".
- `price` is the lowest listed price for one adult and drives the price filter. `priceLabel` overrides the short label, such as "$375/boat". `priceFrom` adds a plus sign.
- Use exactly one of `hours` (all seven days, 24-hour times, `null` when closed) or `hoursText`. Places with only `hoursText` are left out of the open-time filters.
- `hoursSource: "google"` shows a "Google listing" note. Remove it once the hours are confirmed with the venue.
- `pinSource` says where `lat` and `lng` came from: `nad` (US National Address Database), `overture` (Overture Maps, which includes OpenStreetMap), `estimate`, or `google`. Don't add new `google` pins. Changing the sources used means updating the credits in `site/index.html`.
- `access`: `all-genders`, `women-only`, `men-only`, `separate-areas`, `private` or `unknown`. Women-only sessions at a mixed venue use `womenOnlyTimes: true`.
- `swimwear` must start with a word that the Swimwear filter in `app.js` matches.
- Only tag features a source confirms. Each tag and area needs a matching checkbox in `F` in `app.js`; the validator checks this.
- Don't add tags for sauna, cold plunge or 18+. They come from `sauna`, `coldPlunge` and `ageRule`.
- Update `lastChecked` whenever you verify a record.
- Never change an existing `id`. Saved places in people's browsers use it.

## Page

- `fromRecord` in `app.js` maps the JSON fields to short names (`n` is name, `c` is category, `h` is hours).
- In `F`, groups with `and: 1` need every ticked box to match. The others need any one.
- "Open now" uses Seattle time, whatever the visitor's time zone.
- Escape data with `esc()` before it goes into HTML.
- Check at 360px and desktop widths, in light and dark.
- `site/geo.js` is generated. Change `scripts/build_geo.py` instead.

## Claude artifact

The first version lives at https://claude.ai/artifact/QkfqQ65ui8DmMENHWCDnZV. It is a separate copy and does not update from this repo. An artifact page can load libraries from cdnjs but not remote images, so a tile basemap such as OpenStreetMap works only on a normal host.
