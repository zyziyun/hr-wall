# HR Wall

Live group heart rate on the gym TV, from a Chrome tab. Pair standard Bluetooth chest straps, and each athlete gets a big tile with BPM, % of max HR, zone color, zone minutes and calories. End the class to get a CSV and a summary image.

Live: https://hrwall.vercel.app · Demo without a strap: https://hrwall.vercel.app/app/?demo

![HR Wall in demo mode](public/wall-demo.png)

*Screenshot of demo mode. The athletes are simulated.*

## Who it is for

Personal trainers with a few clients, small group classes, and home workout groups who already own Bluetooth straps and do not want to buy a class system.

## What works

- Any strap with the standard Bluetooth Heart Rate service (0x180D, measurement 0x2A37): Polar H9 and H10, Wahoo TICKR, Coospo, Garmin HRM-Dual over Bluetooth.
- Chrome or Edge on Windows, macOS, Linux or ChromeOS.

## Limits, stated plainly

- **No Safari, no iPhone, no iPad.** Apple does not ship Web Bluetooth. Chrome on iOS uses Safari's engine, so it does not work either.
- **About 4 to 7 straps per laptop.** The ceiling comes from the Bluetooth chip and OS, not this app. No browser vendor publishes a number. Public reports: Microsoft Q&A says 3 to 4 in practice on Windows; Android hangs on the 8th connection; a Web Bluetooth dashboard author saw failures after 4. Above the limit, Windows may drop notifications without an error, so tiles show "No signal" when data stops instead of freezing the last number. Use the in-app laptop check to find your own ceiling.
- **One connection per strap on most models.** Close Strava, Zwift or Polar Beat on the athlete's phone first. The Polar H10 accepts two.
- **Re-pick after reload.** Chrome asks you to choose each strap again after a page reload. Names, age and max HR come back automatically, keyed by strap. Where Chrome exposes `navigator.bluetooth.getDevices()` (currently behind `chrome://flags/#enable-web-bluetooth-new-permissions-backend`), "Re-add last class's straps" reconnects without the picker.

## How it is built

Static site, no backend. Vite and plain TypeScript, no framework. Everything stays in the browser.

| File | What it does |
|---|---|
| `src/core/hr/parse.ts` | 0x2A37 parser: 8 and 16 bit HR, contact flags, energy expended, RR intervals. Plus an encoder used by demo mode and tests. |
| `src/app/ble.ts` | One `Strap` per device: GATT connect with timeout, notifications, battery read, reconnect with backoff (0.5 s to 15 s, forever, "lost" after 60 s). |
| `src/core/hr/zones.ts` | Max HR (Tanaka, or a measured override), 5 zones on % of max, calories (Keytel 2005). |
| `src/core/hr/session.ts` | Zone time and calorie accumulation. Gaps over 5 s and paused time are never credited. |
| `src/core/hr/demo.ts` | Simulated athletes that emit real 0x2A37 bytes through the same parser. |
| `src/app/` | The wall UI, dialogs, CSV and PNG export, localStorage. |
| `src/config.ts` | PayPal link, affiliate links, analytics and AdSense ids. All empty by default. |

### Zones

| Zone | % of max HR | Color |
|---|---|---|
| Resting | under 50 | grey |
| Z1 Warm up | 50 to 59 | slate |
| Z2 Easy | 60 to 69 | blue |
| Z3 Aerobic | 70 to 79 | green |
| Z4 Threshold | 80 to 89 | orange |
| Z5 Max | 90 and up | red |

The tile's percent is floored so it never disagrees with the zone.

## Develop

```bash
npm install
npm run dev          # http://localhost:5175
npm test             # unit tests (parser, zones, session, license, CSV, demo)
npm run test:e2e     # Playwright in Chrome: demo flow, fake Web Bluetooth flow, site checks
npm run build
```

The e2e suite installs a fake `navigator.bluetooth` that drives the real `Strap` class, including a dropped link with failed reconnect attempts.

## Demo mode

`/app/?demo` runs a simulated class. A yellow banner sits on every screen, exports are named `hr-wall_DEMO_...` and every CSV row says `DEMO (simulated athletes, not real measurements)`. Real straps and simulated athletes never share a wall. `?speed=N` runs the demo clock faster for recordings.

## Pro and license keys

Free covers up to 4 athletes (`FREE_ATHLETE_LIMIT` in `src/config.ts`). Pro adds branded summary images, gym name and color, session history and no athlete cap. Keys are honor-system and checked offline:

```bash
npm run keygen -- 5
```

## Privacy

No accounts, no server, no uploads. See [/privacy](https://hrwall.vercel.app/privacy/).

Not a medical device. Zones and calories are training guides.

## License

MIT
