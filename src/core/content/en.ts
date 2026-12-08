// English content for the guide pages, the changelog and the privacy page. build-pages.mjs turns these into HTML.
// zh.ts, fr.ts and es.ts mirror this file with the same slugs, dates and structure.
// Rules for this copy: no em dashes, plain sentences, every number either measured in this
// repo or cited to its source.

import type { Content } from './types';

const guides: Content['guides'] = [
  {
    slug: 'tv-setup',
    title: 'Put a live heart rate wall on the gym TV',
    description: 'Where to put the laptop, HDMI or casting, TV picture settings, keeping the screen awake, and how big the numbers are from the back of the room.',
    updated: '2026-12-08',
    body: `
<p>HR Wall runs in a Chrome or Edge tab. The laptop talks to the straps over Bluetooth and sends the picture to the TV. Get these five things right once and every class after that is two clicks.</p>

<h2>1. Put the laptop in the room, not behind a wall</h2>
<p>Bluetooth heart rate straps are low power radios. Bodies and walls block them well. A laptop on a shelf in the back office will drop straps that work fine from the front of the room. Put it near the middle of the space at chest height or higher, with a clear line to where people train. If a lane keeps saying Reconnecting while the athlete is at the far end, move the laptop before you blame the strap.</p>

<h2>2. HDMI if you can, casting if you must</h2>
<p>An HDMI cable is the most reliable link. Casting the tab works too, and the delay it adds does not matter much because straps send about one reading per second. With casting, check that the laptop does not pause the tab when the lid is closed. The simplest setup is lid open, charger in, HDMI out.</p>
<p>On a Mac or Windows laptop, choose <strong>mirror</strong> if you also want to see the wall on the laptop, or <strong>extend</strong> and drag the window to the TV. Then press <kbd>F</kbd> in HR Wall for fullscreen. The buttons fade after three seconds without a mouse move.</p>

<h2>3. Fix the TV picture once</h2>
<ul>
  <li>Set the TV input to <strong>PC</strong> or <strong>Game</strong> mode. Movie modes often zoom the picture slightly, which crops the clock and the edges of each lane.</li>
  <li>Turn off motion smoothing. It smears the numbers as they change.</li>
  <li>Use the TV's native resolution on the laptop side, usually 1920 by 1080 or 3840 by 2160.</li>
</ul>

<h2>4. Keep the screen awake</h2>
<p>When a class is running, HR Wall asks the browser to keep the screen on. Some laptops still dim on battery or after a power setting kicks in. Plug in the charger and set the display to never sleep while plugged in. If the wake lock fails, HR Wall tells you once with a toast.</p>

<h2>5. Check it from the back of the room</h2>
<p>These are the text sizes the wall uses on a 1920 by 1080 screen in fullscreen, measured in Chrome:</p>
<table>
  <thead><tr><th scope="col">On screen</th><th scope="col">4 athletes</th><th scope="col">6 athletes</th></tr></thead>
  <tbody>
    <tr><th scope="row">Heart rate</th><td>151 px</td><td>123 px</td></tr>
    <tr><th scope="row">Name</th><td>73 px</td><td>49 px</td></tr>
    <tr><th scope="row">Zone and % of max</th><td>57 px</td><td>39 px</td></tr>
    <tr><th scope="row">Minutes in Z3 and up</th><td>73 px</td><td>53 px</td></tr>
  </tbody>
</table>
<p>A 55 inch 16:9 TV is about 1,218 mm wide, so each pixel of a 1920 wide picture is about 0.63 mm. The heart rate is set at a 151 px font size. Digits in system fonts are about 70% of the font size, so they stand roughly 105 px, or about 67 mm, tall. That is the number people glance at mid set. Names and zone labels are smaller, so stand where your farthest athlete trains and check that you can read them. If you cannot, use a bigger TV or fewer athletes per screen.</p>

<h2>Before the first class</h2>
<ol>
  <li>Open <a href="/">the home page</a> on that laptop and run the laptop check.</li>
  <li>Pair your own strap and walk to every corner of the room.</li>
  <li>Run <a href="/app/?demo">the demo</a> on the TV for a minute to check the picture.</li>
</ol>
`,
  },
  {
    slug: 'heart-rate-zones-for-hiit',
    title: 'Heart rate zones for HIIT and group classes',
    description: 'The five zone model HR Wall uses, how max heart rate is estimated, why the age formula can be wrong for one person, and how to read the wall during intervals.',
    updated: '2026-12-08',
    body: `
<p>A zone is a band of heart rate as a share of someone's maximum. Zones let a 25 year old and a 60 year old work at the same relative effort while showing different numbers. HR Wall uses a common five zone model.</p>

<table>
  <thead><tr><th scope="col">Zone</th><th scope="col">% of max heart rate</th><th scope="col">What it usually feels like</th></tr></thead>
  <tbody>
    <tr><th scope="row"><span class="zchip z1">Z1</span> Warm up</th><td>50 to 59%</td><td>Easy movement, full conversation</td></tr>
    <tr><th scope="row"><span class="zchip z2">Z2</span> Easy</th><td>60 to 69%</td><td>Steady, can talk in sentences</td></tr>
    <tr><th scope="row"><span class="zchip z3">Z3</span> Aerobic</th><td>70 to 79%</td><td>Working, short sentences</td></tr>
    <tr><th scope="row"><span class="zchip z4">Z4</span> Threshold</th><td>80 to 89%</td><td>Hard, a few words at a time</td></tr>
    <tr><th scope="row"><span class="zchip z5">Z5</span> Max</th><td>90% and up</td><td>All out, seconds to a minute or two</td></tr>
  </tbody>
</table>
<p>Below 50% the lane shows Resting. The feel column is a rough guide that varies by person and fitness. It is not a test.</p>

<h2>Where max heart rate comes from</h2>
<p>If you enter only an age, HR Wall estimates max heart rate with the Tanaka formula, 208 minus 0.7 times age. Tanaka, Monahan and Seals published it in 2001 in the Journal of the American College of Cardiology after pooling many studies, and found it fit measured values better than the older 220 minus age.</p>
<p>Any age formula describes an average. For one person it can be off by a lot in either direction. If an athlete has a max from a recent hard test or a race, type it into Max HR on their lane. A real number always beats the formula.</p>
<p>Signs the estimate is wrong for someone: they sit in Z5 for whole intervals while still talking, or they never get past Z3 while clearly working flat out. Ask them, then adjust their max.</p>

<h2>Reading the wall during intervals</h2>
<ul>
  <li><strong>Heart rate lags effort.</strong> At the start of a hard interval the number takes a while to climb. In a 20 second interval it may peak after the work ends. Judge short intervals by the peak, not by where the number is when you shout go.</li>
  <li><strong>Work intervals</strong> in most HIIT formats aim for Z4 and Z5. If everyone stays in Z3, the work is too short, the rest too long, or the effort too low.</li>
  <li><strong>Recovery is a fitness signal.</strong> How fast a lane drops from Z5 back to Z3 during rest tends to improve as people get fitter. Watch the same client over a few weeks.</li>
  <li><strong>The marker on the track</strong> shows exactly where someone sits inside their zone. A marker at the right edge of Z4 is one push from Z5.</li>
</ul>

<h2>Minutes in Z3 and up</h2>
<p>The big number on the right of each lane counts minutes in zones 3, 4 and 5 while the class clock runs. It is one number clients understand and want to beat. The summary after class ranks people by it and shows minutes in every zone.</p>
<p>HR Wall is a training display, not a medical device. Zones are a guide, and nobody should push into Z5 against a doctor's advice.</p>
`,
  },
  {
    slug: 'pair-bluetooth-heart-rate-strap',
    title: 'Fix Bluetooth heart rate strap pairing in Chrome',
    description: 'A strap missing from the list, connecting then dropping, or gone after a reload. Fixes by symptom for Polar, Wahoo, Garmin and Coospo straps in Chrome or Edge.',
    updated: '2026-12-08',
    body: `
<p>HR Wall uses Web Bluetooth, which works in Chrome and Edge on Windows, macOS, Linux and ChromeOS. It does not work in Safari or any browser on iPhone or iPad. Most pairing problems are one of the five below.</p>

<h2>The strap is not in Chrome's list</h2>
<ol>
  <li><strong>Wake the strap.</strong> Most chest straps only turn on when the pads touch wet skin. Wet the pads, put it on, wait ten seconds.</li>
  <li><strong>Free it from other apps.</strong> Many straps take only one Bluetooth connection at a time. If the athlete's phone has Strava, Zwift, Peloton or the brand's app open, the strap may be busy. Close the app or turn off Bluetooth on the phone. The Polar H10 can take two connections, so it usually shows up anyway.</li>
  <li><strong>Check it speaks Bluetooth.</strong> Straps that only use ANT+ never show up in a browser. Garmin HRM-Dual and HRM-Pro speak both; HR Wall uses the Bluetooth side.</li>
  <li><strong>Check the laptop.</strong> Bluetooth must be on, and Chrome needs permission to use it. On macOS, look in System Settings under Privacy and Security, Bluetooth. Run the laptop check on the home page to see what the browser reports.</li>
</ol>

<h2>It connects, then keeps dropping</h2>
<ul>
  <li><strong>Distance and bodies.</strong> Move the laptop closer to where people train, at chest height. See <a href="/guides/tv-setup/">the TV setup guide</a>.</li>
  <li><strong>Dry contact.</strong> If the lane says Check strap contact, the strap is on but cannot read a heartbeat. Wet the pads and tighten the band.</li>
  <li><strong>The laptop is at its limit.</strong> Every Bluetooth chip holds only so many connections. Public reports put it between about 4 and 7: <a href="https://learn.microsoft.com/en-us/answers/questions/452987/how-many-ble-bonding-connection-are-supported-by-w">Microsoft Q&amp;A</a> on Windows, an <a href="https://github.com/orgs/espruino/discussions/1966">Espruino thread</a>, and the open <a href="https://github.com/WebBluetoothCG/web-bluetooth/issues/342">Web Bluetooth spec issue</a>. On Windows the extra straps can stop updating without an error. If the newest strap is the one that fails, you have likely found your laptop's ceiling. HR Wall tells you when a new strap fails to connect with 4 or more already on the wall.</li>
</ul>
<p>When a strap drops, HR Wall keeps retrying on its own with growing waits, and never gives up. After about a minute without data the lane says Lost and you can click it to retry at once or remove it.</p>

<h2>Everything is gone after a reload</h2>
<p>Chrome forgets which straps a page may use when you reload, unless the experimental permission to remember devices is on. Click Add strap and pick each one again. Names, ages, weights and max heart rates come back on their own, because HR Wall saves them on the laptop for each strap.</p>

<h2>The name in the list is not the athlete</h2>
<p>Chrome shows the strap's own name, like Polar H10 6A7B8C9D. The last digits are printed on the sensor. Write the athlete's name on the strap's pouch, or name the lane once and HR Wall will remember it for that strap.</p>

<h2>Notes by brand</h2>
<table>
  <thead><tr><th scope="col">Strap</th><th scope="col">What to know</th></tr></thead>
  <tbody>
    <tr><th scope="row">Polar H9, H10</th><td>Standard Bluetooth heart rate. Polar lists two Bluetooth connections at once for the H10, so a phone app and HR Wall should both be able to read it.</td></tr>
    <tr><th scope="row">Wahoo TICKR</th><td>Standard Bluetooth heart rate. The lights on the pod show it is awake.</td></tr>
    <tr><th scope="row">Garmin HRM-Dual, HRM-Pro</th><td>Pick the Bluetooth entry. ANT+ is not visible to a browser.</td></tr>
    <tr><th scope="row">Coospo and other budget straps</th><td>Usually standard Bluetooth heart rate. If it works with Zwift over Bluetooth, it will very likely work here.</td></tr>
  </tbody>
</table>
<p>These notes come from each strap using the standard Bluetooth Heart Rate profile and from the makers' own specs. None of these straps has been tested on HR Wall yet, so pair one before you plan a class around it.</p>
`,
  },
  {
    slug: 'pulses-myzone-alternative',
    title: 'HR Wall, Pulses, Myzone and Polar Club compared',
    description: 'An honest comparison of group heart rate displays for small gyms and trainers: what each one needs, what it costs, and where HR Wall is the wrong choice.',
    updated: '2026-12-08',
    body: `
<p>Every tool here puts a group's heart rate on a screen. They differ in the hardware they need, how many people they hold, and who pays. Prices below were read from each vendor's own page in December 2026 and can change: <a href="https://www.getpulsesapp.com/pricing">Pulses pricing</a>, the <a href="https://apps.apple.com/us/app/pulses-group-heart-rate/id6504866987">Pulses App Store listing</a>, <a href="https://www.polar.com/en/club">Polar Club</a> and <a href="https://www.myzone.org/">Myzone</a>.</p>

<table class="compare">
  <thead><tr><th scope="col"></th><th scope="col">HR Wall</th><th scope="col">Pulses</th><th scope="col">Myzone</th><th scope="col">Polar Club</th></tr></thead>
  <tbody>
    <tr><th scope="row">Runs on</th><td>Chrome or Edge on a laptop</td><td>iPhone or iPad app</td><td>Myzone app and club console</td><td>Polar Club iPad app cast to a screen</td></tr>
    <tr><th scope="row">Straps</th><td>Any standard Bluetooth strap</td><td>Bluetooth straps</td><td>Myzone belts</td><td>Polar sensors</td></tr>
    <tr><th scope="row">Group size</th><td>About 4 to 7 per laptop</td><td>Up to 20</td><td>Club scale</td><td>Up to 90</td></tr>
    <tr><th scope="row">Price to start</th><td>Free for 4, Pro $39 a year</td><td>$149.99 a year in the US</td><td>Belts plus club fees, quoted per club</td><td>Subscription after a 30 day trial, price shown at sign up</td></tr>
    <tr><th scope="row">Member app</th><td>No</td><td>No</td><td>Yes</td><td>Yes</td></tr>
    <tr><th scope="row">Data leaves the room</th><td>No, stays on the laptop</td><td>See vendor</td><td>Yes, cloud accounts</td><td>Yes, cloud accounts</td></tr>
  </tbody>
</table>

<h2>When HR Wall fits</h2>
<ul>
  <li>You are a trainer or a small studio with a few clients at a time and a laptop already plugged into a TV.</li>
  <li>Clients own different brands of straps, or you have a handful of cheap ones.</li>
  <li>You want to try a heart rate screen this week without a contract or an account.</li>
</ul>

<h2>When something else is better</h2>
<ul>
  <li><strong>Classes of 10 or more every day.</strong> One laptop's Bluetooth will not hold that many straps. Pulses on an iPad holds up to 20, and club systems use ANT+ receivers built for big rooms.</li>
  <li><strong>You only have Apple devices.</strong> Web Bluetooth does not work on iPhone or iPad. Pulses is built for that setup.</li>
  <li><strong>You want members to track workouts between visits.</strong> Myzone and Polar Club give each member an app and history. HR Wall has none of that, on purpose.</li>
  <li><strong>Schools that need reports per student across many classes.</strong> Polar's education products are designed for that.</li>
</ul>

<h2>What HR Wall does that the others do not</h2>
<p>It runs in a browser tab, so there is nothing to install on the laptop at the front desk. It mixes strap brands. Heart rate never leaves the laptop, and there are no accounts. The summary after class is a CSV and an image you can text to the group.</p>
`,
  },
  {
    slug: 'how-the-numbers-work',
    title: 'How HR Wall calculates zones, minutes and calories',
    description: 'The exact formulas behind % of max, zones, minutes in each zone and calories, with sources and the limits of each one.',
    updated: '2026-12-08',
    body: `
<p>Every number on the wall comes from heart rate, the athlete's profile and the class clock. Nothing is sent to a server. This page lists the exact rules, so a coach can explain the numbers to a client.</p>

<h2>Heart rate</h2>
<p>The strap sends a Bluetooth Heart Rate Measurement, characteristic 0x2A37, about once a second. HR Wall reads 8 or 16 bit heart rate, the skin contact bits, the energy field and RR intervals from it. Readings under 25 or over 250 bpm are dropped as noise. If no reading arrives for 5 seconds, the lane shows No signal instead of a frozen number.</p>

<h2>Max heart rate</h2>
<p>A tested max typed on the lane wins. Otherwise HR Wall uses Tanaka et al. 2001: <code>max = 208 - 0.7 x age</code>, rounded. With no age, it assumes 190 bpm and you should set an age.</p>

<h2>% of max and zone</h2>
<p><code>% of max = floor(heart rate / max x 100)</code>. It rounds down so the percent never disagrees with the zone: 89.6% shows as 89 and stays in zone 4. Zones start at 50, 60, 70, 80 and 90%.</p>

<h2>Minutes in each zone</h2>
<p>Time counts only while the class clock runs. The time between two readings is credited to the zone of the earlier one. A gap longer than 5 seconds is not counted at all, so a strap that drops out for a minute earns nobody a minute. Pausing the clock or a strap reconnecting starts a fresh chain. <strong>Minutes in Z3 and up</strong> is zones 3, 4 and 5 added together.</p>

<h2>Calories</h2>
<p>Calories use the heart rate equations from Keytel et al., 2005, in the Journal of Sports Sciences. Per minute:</p>
<ul>
  <li>Men: <code>(-55.0969 + 0.6309 x HR + 0.1988 x weight kg + 0.2017 x age) / 4.184</code></li>
  <li>Women: <code>(-20.4022 + 0.4472 x HR - 0.1263 x weight kg + 0.074 x age) / 4.184</code></li>
</ul>
<p>If sex is not set, HR Wall averages the two. If age or weight is missing it assumes 35 years and 70 kg, and the lane puts a ~ in front of the number to show it is rough. Below zone 1 it counts 0, because the equation was fitted on exercise and overestimates at rest.</p>
<p>Heart rate calorie estimates can be well off for any one person. Use them to compare one class with the next for the same client, not as a measurement.</p>

<h2>Average and peak</h2>
<p>Average heart rate in the summary is the time weighted average over counted seconds. Peak is the highest accepted reading while the clock ran.</p>

<h2>Demo mode</h2>
<p>Demo athletes are simulated. The demo builds real 0x2A37 packets and feeds them through the same parser as a real strap, so it tests the same code path. Everything from demo mode is labeled DEMO, including the CSV and the image.</p>
<p>The code is open on <a href="https://github.com/zyziyun/hr-wall">GitHub</a>. The math lives in <code>src/core/hr/zones.ts</code> and <code>src/core/hr/session.ts</code>, with unit tests for each rule.</p>
`,
  },
];

const changelog: Content['changelog'] = [
  {
    date: '2026-12-08',
    title: 'Four languages and a new color system',
    items: [
      'The site and the wall now come in English, Chinese, French and Spanish. Pick a language at the top of any page and the choice is remembered.',
      'Colors come from the Radix Colors scales, with contrast checked by tests so every text and button meets WCAG.',
      'Heart rate parsing, zone math and all copy now live in a core module with no browser code, ready for a future iPhone and iPad app.',
      'Lanes size themselves to the screen: long names shrink to fit instead of breaking mid-word, and the heart rate never runs into the zone label.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'A wall built for the TV',
    items: [
      'New lane layout: one row per athlete with an initial, heart rate, zone, a Z1 to Z5 track with a marker, and minutes in each zone.',
      'Text scales with the screen. At 1920 by 1080 with 4 athletes the heart rate is 151 px and names are 73 px.',
      'Rank view in the menu orders lanes by minutes in Z3 and up.',
      'The summary is now a card per athlete with zone minutes, average, peak and calories, sorted by effort.',
      'Phones get stacked cards with every number visible.',
      'Five guides: TV setup, zones for HIIT, pairing fixes, an honest comparison, and how the numbers work.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'First release',
    items: [
      'Pair standard Bluetooth heart rate straps in Chrome or Edge and show them on the TV.',
      'Zones from age or a tested max, zone minutes and calorie estimates.',
      'Straps that drop reconnect on their own.',
      'CSV and summary image after class. Demo mode, labeled everywhere.',
      'Free for 4 athletes. Pro adds branding, history and no cap.',
    ],
  },
];

const privacy = `
    <h2>The short version</h2>
    <p>Heart rate data goes from the strap to your browser and stays on that laptop. HR Wall has no accounts and no server that receives heart rate, names or sessions.</p>
    <h2>What is stored on your laptop</h2>
    <ul>
      <li>Names, ages, weights, sex and max HR you type for each strap, stored with the strap's Bluetooth ID and model name, so they come back next class.</li>
      <li>Your interval timer settings.</li>
      <li>Your Pro license key and branding, if you use Pro.</li>
      <li>Session summaries, if you use Pro history.</li>
    </ul>
    <p>All of it sits in the browser's local storage for this site. Clearing site data in Chrome or Edge deletes it. CSV and image exports are files you download and control.</p>
    <h2>Bluetooth</h2>
    <p>Chrome shows its own picker before the site can talk to any strap. HR Wall only asks for the heart rate service and, where available, battery level. It cannot see other Bluetooth devices.</p>
    <h2>Analytics</h2>
    <p>If analytics are turned on, the site uses Plausible, which does not use cookies and does not collect personal data. It counts page views and a few events such as "demo started" or "session ended", with the number of athletes and minutes. Never names or heart rates.</p>
    <h2>Hosting</h2>
    <p>The site is hosted on Vercel. Like any web host, Vercel keeps short request logs that include IP addresses and browser type. Those logs never contain heart rate or names, because the page never sends them.</p>
    <h2>Ads</h2>
    <p>The landing page has one ad slot that is switched off today. If it is switched on, Google AdSense may set cookies on the landing page to serve and measure ads, as described in Google's own privacy policy. Ads never appear on the wall itself.</p>
    <h2>Payments</h2>
    <p>Pro is paid through PayPal. PayPal handles the payment and shares your email with the seller so a license key can be sent. Card details never reach HR Wall.</p>
    <h2>Health data</h2>
    <p>HR Wall is not a medical device. If you coach minors, get consent from parents or the school before entering names, and consider using first names or numbers only.</p>
    <h2>Contact</h2>
    <p>Questions: open an issue on <a href="https://github.com/zyziyun/hr-wall/issues">GitHub</a>.</p>
`;

export const content: Content = { guides, changelog, privacy, privacyUpdated: '2026-12-08' };
