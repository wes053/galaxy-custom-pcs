{
/* ---------- Catalogue: edit parts and prices here (euros, incl. VAT) ----------
   PRICES ARE ROUGH ESTIMATES (Dec 2026). Check every one before selling.
   Sizes are mm, from manufacturer or retailer spec pages; "check" marks one that isn't confirmed.
   cases:   size [length, height, width], gpu = longest card, cooler = tallest air cooler, rad = largest top radiator,
            radDepth = room for radiator + fans, board = largest board
   cards:   size [length, height, thickness], psu = recommended power supply
   coolers: air [width, height, depth], or rad [length, thickness] with the number of fans
   look:    colours and shape hints for the 3D view.  model: optional path to a real .glb, see viewer.js */
const ASSEMBLY = 149;
const PARTS = [
  { key: 'gpu', name: 'Graphics card', items: [
    { id: 'rtx5060', name: 'MSI GeForce RTX 5060 Ventus 2X OC 8 GB', tag: 'GEFORCE RTX 5060', note: 'Small and quiet, for 1080p gaming', price: 329, watts: 145, psu: 550, fans: 2, size: [197, 120, 41], look: { side: 'flat', body: '#1b1d1f', trim: '#3d4246', brand: 'VENTUS' } },
    { id: 'rtx5060ti', name: 'ASUS Dual GeForce RTX 5060 Ti OC 16 GB', tag: 'GEFORCE RTX 5060 Ti', note: '1080p and light 1440p gaming', price: 529, watts: 180, psu: 550, fans: 2, size: [229, 120, 50], look: { side: 'flat', body: '#222527', trim: '#565c60', brand: 'DUAL' } },
    { id: 'rx9060xt', name: 'Sapphire Pulse Radeon RX 9060 XT 16 GB', tag: 'RADEON RX 9060 XT', note: '1080p gaming with plenty of memory', price: 419, watts: 160, psu: 550, fans: 2, size: [240, 124, 46], look: { side: 'flat', body: '#17191b', trim: '#26292b', accent: '#c4252d', hub: '#c4252d', brand: 'PULSE' } },
    { id: 'rtx5070', name: 'MSI GeForce RTX 5070 Ventus 2X OC 12 GB', tag: 'GEFORCE RTX 5070', note: 'Good for 1440p gaming', price: 659, watts: 250, psu: 650, fans: 2, size: [236, 126, 50], look: { side: 'flat', body: '#1b1d1f', trim: '#3d4246', brand: 'VENTUS' } },
    { id: 'rx9070', name: 'PowerColor Reaper Radeon RX 9070 16 GB', tag: 'RADEON RX 9070', note: 'Slim card for 1440p gaming', price: 629, watts: 220, psu: 650, fans: 3, size: [289, 111, 41], look: { side: 'flat', body: '#1a1b1d', trim: '#4a4d50', brand: 'REAPER' } },
    { id: 'rx9070xt', name: 'Sapphire Pulse Radeon RX 9070 XT 16 GB', tag: 'RADEON RX 9070 XT', note: '1440p gaming with room for 4K', price: 719, watts: 304, psu: 750, fans: 3, size: [320, 130, 60] /* thickness: check */, look: { side: 'angled', body: '#17191b', trim: '#26292b', accent: '#c4252d', hub: '#c4252d', brand: 'PULSE' } },
    { id: 'rx9070xtn', name: 'Sapphire Nitro+ Radeon RX 9070 XT 16 GB', tag: 'RADEON RX 9070 XT', note: 'Faster, quieter 9070 XT with a light bar', price: 829, watts: 330, psu: 750, fans: 3, size: [331, 129, 66], look: { side: 'solid', body: '#77736e', trim: '#8b8781', hub: '#c9ccce', lit: true, brand: 'NITRO+' } },
    { id: 'rtx5070ti', name: 'Gigabyte GeForce RTX 5070 Ti Gaming OC 16 GB', tag: 'GEFORCE RTX 5070 Ti', note: 'High-refresh 1440p and 4K gaming', price: 1049, watts: 300, psu: 750, fans: 3, size: [342, 142, 70] /* from the non-OC version: check */, look: { side: 'angled', body: '#232629', trim: '#5b6165', lit: true, brand: 'GIGABYTE' } },
    { id: 'rtx5080', name: 'ASUS TUF Gaming GeForce RTX 5080 OC 16 GB', tag: 'GEFORCE RTX 5080', note: '4K gaming and creative work', price: 1599, watts: 360, psu: 850, fans: 3, size: [348, 146, 72], look: { side: 'angled', body: '#2b2b2c', trim: '#77736d', corners: true, lit: true, brand: 'TUF GAMING' } },
    { id: 'rtx5090', name: 'ASUS ROG Astral GeForce RTX 5090 OC 32 GB', tag: 'GEFORCE RTX 5090', note: '4K at high settings, 3D and local AI', price: 4999, watts: 575, psu: 1000, fans: 3, size: [357.6, 149.3, 76], look: { side: 'solid', body: '#2c2e33', trim: '#85888d', hub: '#a9adb2', backFan: true, lit: true, brand: 'ROG' } } ] },
  { key: 'cpu', name: 'Processor', items: [
    { id: '9600x', name: 'AMD Ryzen 5 9600X', note: '6 cores, a solid start for games', price: 199, watts: 88, socket: 'AM5' },
    { id: '9700x', name: 'AMD Ryzen 7 9700X', note: '8 cores, cool and efficient', price: 299, watts: 88, socket: 'AM5' },
    { id: '7800x3d', name: 'AMD Ryzen 7 7800X3D', note: '8 cores with extra cache for games', price: 359, watts: 162, socket: 'AM5' },
    { id: '9800x3d', name: 'AMD Ryzen 7 9800X3D', note: 'The best-seller for gaming', price: 459, watts: 162, socket: 'AM5' },
    { id: '9850x3d', name: 'AMD Ryzen 7 9850X3D', note: 'A few percent faster than the 9800X3D', price: 509, watts: 162, socket: 'AM5' },
    { id: '9950x', name: 'AMD Ryzen 9 9950X', note: '16 cores for rendering and code', price: 549, watts: 230, socket: 'AM5' },
    { id: '9950x3d', name: 'AMD Ryzen 9 9950X3D', note: '16 cores for games and heavy work', price: 699, watts: 230, socket: 'AM5' },
    { id: '250k', name: 'Intel Core Ultra 5 250K Plus', note: '18 cores, strong value', price: 229, watts: 159, socket: 'LGA1851' },
    { id: '270k', name: 'Intel Core Ultra 7 270K Plus', note: '24 cores for games and editing', price: 339, watts: 250, socket: 'LGA1851' },
    { id: '285k', name: 'Intel Core Ultra 9 285K', note: '24 cores for rendering and code', price: 579, watts: 250, socket: 'LGA1851' } ] },
  { key: 'board', name: 'Motherboard', items: [
    { id: 'b850m', name: 'MSI MAG B850M Mortar WiFi', note: 'Smaller micro-ATX board', price: 199, socket: 'AM5', form: 'mATX', look: { sink: '#34383b', text: 'MORTAR' } },
    { id: 'b850a', name: 'Gigabyte B850 AORUS Elite WiFi7', note: 'Everything most builds need', price: 209, socket: 'AM5', form: 'ATX', look: { sink: '#4a4f53', text: 'AORUS' } },
    { id: 'b850', name: 'MSI MAG B850 Tomahawk MAX WiFi', note: 'The popular all-rounder', price: 229, socket: 'AM5', form: 'ATX', look: { sink: '#2b2e31', text: 'TOMAHAWK' } },
    { id: 'x870e', name: 'ASUS ROG Strix X870E-E Gaming WiFi', note: 'More fast USB and drive slots', price: 469, socket: 'AM5', form: 'ATX', tier: 'high', look: { sink: '#25272b', text: 'STRIX' } },
    { id: 'b860m', name: 'MSI MAG B860M Mortar WiFi', note: 'Smaller micro-ATX board', price: 189, socket: 'LGA1851', form: 'mATX', look: { sink: '#34383b', text: 'MORTAR' } },
    { id: 'b860', name: 'MSI MAG B860 Tomahawk WiFi', note: 'Everything most builds need', price: 219, socket: 'LGA1851', form: 'ATX', look: { sink: '#2b2e31', text: 'TOMAHAWK' } },
    { id: 'z890', name: 'ASUS TUF Gaming Z890-Plus WiFi', note: 'Overclocking and more drive slots', price: 299, socket: 'LGA1851', form: 'ATX', look: { sink: '#3a3c3d', text: 'TUF' } },
    { id: 'z890h', name: 'ASUS ROG Maximus Z890 Hero', note: 'Top of the range', price: 629, socket: 'LGA1851', form: 'ATX', tier: 'high', look: { sink: '#222428', text: 'MAXIMUS' } } ] },
  { key: 'ram', name: 'Memory', items: [
    { id: 'fury32', name: 'Kingston FURY Beast 32 GB DDR5-6000', note: '2 × 16 GB, no lighting', price: 429, gb: 32, look: { h: 35, color: '#1a1c1e', brand: 'FURY' } },
    { id: 'veng32', name: 'Corsair Vengeance RGB 32 GB DDR5-6000', note: '2 × 16 GB, right for gaming', price: 469, gb: 32, look: { h: 45, lit: true, color: '#1e2022', brand: 'VENGEANCE' } },
    { id: 'tz32', name: 'G.Skill Trident Z5 Neo RGB 32 GB DDR5-6000 CL30', note: '2 × 16 GB, the fastest for Ryzen', price: 499, gb: 32, look: { h: 44, lit: true, color: '#3c4043', brand: 'TRIDENT Z5' } },
    { id: 'veng64', name: 'Corsair Vengeance RGB 64 GB DDR5-6000', note: '2 × 32 GB, for editing and 3D', price: 899, gb: 64, look: { h: 45, lit: true, color: '#1e2022', brand: 'VENGEANCE' } },
    { id: 'tz64', name: 'G.Skill Trident Z5 Neo RGB 64 GB DDR5-6000 CL30', note: '2 × 32 GB, fast and roomy', price: 959, gb: 64, look: { h: 44, lit: true, color: '#3c4043', brand: 'TRIDENT Z5' } },
    { id: 'veng96', name: 'Corsair Vengeance 96 GB DDR5-6000', note: '2 × 48 GB, for very large projects', price: 1399, gb: 96, look: { h: 35, color: '#1e2022', brand: 'VENGEANCE' } } ] },
  { key: 'ssd', name: 'Storage', items: [
    { id: '990-1', name: 'Samsung 990 Pro 1 TB', note: 'Windows and a handful of games', price: 199, tb: 1 },
    { id: '850-2', name: 'WD Black SN850X 2 TB', note: 'Room for a full library', price: 339, tb: 2 },
    { id: '990-2', name: 'Samsung 990 Pro 2 TB', note: 'Room for a full library', price: 349, tb: 2 },
    { id: '9100-2', name: 'Samsung 9100 Pro 2 TB', note: 'PCIe 5.0, about twice as fast on paper', price: 399, tb: 2 },
    { id: '8100-2', name: 'WD Black SN8100 2 TB', note: 'PCIe 5.0, the fastest here', price: 419, tb: 2 },
    { id: '990-4', name: 'Samsung 990 Pro 4 TB', note: 'For footage and big projects', price: 649, tb: 4 } ] },
  { key: 'cooler', name: 'Cooling', items: [
    { id: 'pa120', name: 'Thermalright Peerless Assassin 120 SE', note: 'Air cooler, hard to beat for the price', price: 39, air: [125, 155, 135], look: { fin: 'alu', fan: 'black', size: 120 } },
    { id: 'drp5', name: 'be quiet! Dark Rock Pro 5', note: 'Air cooler, all black and very quiet', price: 89, air: [136, 168, 145], look: { fin: 'black', fan: 'black', size: 120, cover: true } },
    { id: 'nhd15', name: 'Noctua NH-D15 G2', note: 'Air cooler, the best there is', price: 149, air: [150, 168, 152], look: { fin: 'alu', fan: 'noctua', size: 140 } },
    { id: 'lf240', name: 'Arctic Liquid Freezer III Pro 240', note: 'Liquid cooler, two radiator fans', price: 85, rad: [277, 38], fans: 2, look: { pump: 'arctic', fan: 'plain' } },
    { id: 'titan240', name: 'Corsair iCUE LINK TITAN 240 RX RGB', note: 'Liquid cooler with lighting', price: 169, rad: [277, 27], fans: 2, look: { pump: 'ring', fan: 'lit', lit: true } },
    { id: 'lf360', name: 'Arctic Liquid Freezer III Pro 360', note: 'Liquid cooler, top of the tests', price: 105, rad: [398, 38], fans: 3, look: { pump: 'arctic', fan: 'plain' } },
    { id: 'titan360', name: 'Corsair iCUE LINK TITAN 360 RX RGB', note: 'Liquid cooler with lighting', price: 209, rad: [396, 27], fans: 3, look: { pump: 'ring', fan: 'lit', lit: true } },
    { id: 'kraken360', name: 'NZXT Kraken Elite 360 RGB', note: 'Liquid cooler with a round screen', price: 289, rad: [401, 27], fans: 3, look: { pump: 'screen', fan: 'lit', lit: true } } ] },
  { key: 'psu', name: 'Power supply', items: [
    { id: 'pp750', name: 'be quiet! Pure Power 13 M 750 W', tag: 'be quiet!', note: 'Quiet, enough for most builds', price: 115, watts: 750 },
    { id: 'rm750', name: 'Corsair RM750x 750 W', tag: 'CORSAIR RMx', note: 'Fully modular', price: 129, watts: 750 },
    { id: 'pp850', name: 'be quiet! Pure Power 13 M 850 W', tag: 'be quiet!', note: 'Quiet, fully modular', price: 135, watts: 850 },
    { id: 'msi850', name: 'MSI MAG A850GL PCIE5 850 W', tag: 'MSI MAG', note: 'Fully modular', price: 119, watts: 850 },
    { id: 'rm850', name: 'Corsair RM850x 850 W', tag: 'CORSAIR RMx', note: 'Fully modular', price: 149, watts: 850 },
    { id: 'pp1000', name: 'be quiet! Pure Power 13 M 1000 W', tag: 'be quiet!', note: 'Quiet, for high-end cards', price: 175, watts: 1000 },
    { id: 'rm1000', name: 'Corsair RM1000x 1000 W', tag: 'CORSAIR RMx', note: 'Fully modular', price: 189, watts: 1000 },
    { id: 'hx1200', name: 'Corsair HX1200i 1200 W', tag: 'CORSAIR HXi', note: 'Extra room for upgrades', price: 289, watts: 1200 } ] },
  { key: 'case', name: 'Case', items: [
    { id: 'a3', name: 'Lian Li A3-mATX Wood', note: 'Small case with a wooden front and mesh sides', price: 89, size: [443, 321.5, 194], gpu: 415, cooler: 165, rad: 240, board: 'mATX', look: { front: 'slats', slats: 11, panel: 'mesh', psu: 'front', fans: { rear: 120 } } },
    { id: 'air903', name: 'Montech AIR 903 MAX', note: 'Big airflow for little money', price: 85, size: [478, 493, 230], gpu: 400, cooler: 180, rad: 360, board: 'ATX', look: { front: 'mesh', fans: { front: [3, 140], rear: 140, lit: 'front' } } },
    { id: 'xtpro', name: 'Phanteks XT Pro Ultra', note: 'Four lit fans included', price: 99, size: [450, 500, 230], gpu: 415, cooler: 184, rad: 360, radDepth: 60, board: 'ATX', look: { front: 'mesh', fans: { front: [3, 140], rear: 140, lit: 'all' } } },
    { id: 'h5', name: 'NZXT H5 Flow RGB', note: 'Clean and compact with lit front fans', price: 109, size: [430, 465, 225], gpu: 410, cooler: 170, rad: 240, radDepth: 55, board: 'ATX', look: { front: 'mesh', chin: 52, lower: 92, fans: { front: [3, 120], rear: 120, lit: 'front' } } },
    { id: 'l217', name: 'Lian Li Lancool 217', note: 'Wood trim and huge 170 mm fans', price: 129, size: [482, 503, 238], gpu: 380, cooler: 180, rad: 360, board: 'ATX', look: { front: 'woodframe', lower: 96, fans: { front: [2, 170], rear: 140, floor: 2 } } },
    { id: 'frame', name: 'Corsair FRAME 4000D RS ARGB', note: 'Easy to upgrade, three lit fans', price: 129, size: [487, 486, 239], gpu: 405, cooler: 170, rad: 360, board: 'ATX', look: { front: 'mesh', chin: 14, fans: { front: [3, 120], lit: 'front' } } },
    { id: 'north', name: 'Fractal Design North', note: 'Wooden front that fits a living room', price: 139, size: [447, 469, 215], gpu: 355, cooler: 170, rad: 240, board: 'ATX', look: { front: 'slats', slats: 9, fans: { front: [2, 140] } } },
    { id: 'h7', name: 'NZXT H7 Flow', note: 'Roomy, clean and easy to cool', price: 139, size: [468, 544, 244], gpu: 410, cooler: 185, rad: 360, board: 'ATX', look: { front: 'mesh', chin: 60, lower: 70, fans: { front: [3, 120] } } },
    { id: 'o11', name: 'Lian Li O11 Dynamic EVO', note: 'Glass on the front and side, lit fans fitted by us', price: 219, size: [465, 459, 285], gpu: 426, cooler: 167, rad: 360, radDepth: 87.5, board: 'ATX', look: { front: 'glass', psu: 'back', fans: { side: 3, rear: 120, lit: 'all' } } },
    { id: 'northxl', name: 'Fractal Design North XL', note: 'The North with room for everything', price: 179, size: [503, 509, 240], gpu: 413, cooler: 185, rad: 360, board: 'ATX', look: { front: 'slats', slats: 10, fans: { front: [3, 140] } } } ] },
  { key: 'finish', name: 'Finish', swatch: true, items: [
    { id: 'black', name: 'Black', price: 0, color: '#1b2123' },
    { id: 'white', name: 'White', price: 0, color: '#f2f4f2' } ] },
  { key: 'light', name: 'Lighting', swatch: true, items: [
    { id: 'apricot', name: 'Apricot', price: 0, color: '#ff9b6a' },
    { id: 'ice', name: 'Ice', price: 0, color: '#8fe3ff' },
    { id: 'violet', name: 'Violet', price: 0, color: '#a98bff' },
    { id: 'rose', name: 'Rose', price: 0, color: '#ff6f91' },
    { id: 'lime', name: 'Lime', price: 0, color: '#c8f56a' },
    { id: 'white', name: 'Warm white', price: 0, color: '#fff1dc' },
    { id: 'off', name: 'Off', price: 0, color: '#52676a' } ] },
  { key: 'os', name: 'Windows', items: [
    { id: 'none', name: 'No operating system', note: 'Install your own', price: 0 },
    { id: 'home', name: 'Windows 11 Home', note: 'Installed and updated', price: 119 },
    { id: 'pro', name: 'Windows 11 Pro', note: 'Adds BitLocker and remote desktop', price: 179 } ] }
];
const BUILDS = [
  { name: 'Loft', text: 'A small wooden-fronted PC for 1080p games and everyday work.',
    set: { gpu: 'rx9060xt', cpu: '9600x', board: 'b850m', ram: 'fury32', ssd: '990-1', cooler: 'pa120', psu: 'pp750', case: 'a3', finish: 'black', light: 'white', os: 'home' } },
  { name: 'Studio', text: 'Extra cores and memory for editing, 3D and code.',
    set: { gpu: 'rtx5070ti', cpu: '9950x3d', board: 'x870e', ram: 'tz64', ssd: '990-4', cooler: 'nhd15', psu: 'pp850', case: 'northxl', finish: 'white', light: 'white', os: 'pro' } },
  { name: 'Arena', text: 'Built for 4K gaming, with glass on two sides.',
    set: { gpu: 'rtx5080', cpu: '9850x3d', board: 'b850', ram: 'veng32', ssd: '990-2', cooler: 'kraken360', psu: 'rm850', case: 'o11', finish: 'black', light: 'rose', os: 'home' } }
];
const START = { ...BUILDS[2].set, light: 'apricot' };

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const part = (key, id) => PARTS.find(p => p.key === key).items.find(i => i.id === id);
const get = (s, key) => part(key, s[key]);
const euro = n => '€' + Math.round(n).toLocaleString('en-GB');
const price = s => PARTS.reduce((sum, p) => sum + get(s, p.key).price, ASSEMBLY);
const peak = s => get(s, 'gpu').watts + get(s, 'cpu').watts + 80;
const psuNeeded = s => Math.max(get(s, 'gpu').psu, peak(s) * 1.1);
const valid = s => s && PARTS.every(p => part(p.key, s[p.key]));
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

/* Why an option can't be chosen right now ('' = available) */
function blocked(s, key, item) {
  const box = get(s, 'case');
  if (key === 'gpu' && item.size[0] > box.gpu) return `Too long for the ${box.name}`;
  if (key === 'board' && box.board === 'mATX' && item.form !== 'mATX') return `Too big for the ${box.name}`;
  if (key === 'cooler') {
    if (item.air && item.air[1] > box.cooler) return `Too tall for the ${box.name}`;
    if (item.rad && item.fans * 120 > box.rad) return `The ${box.name} takes up to ${box.rad} mm on top`;
    if (item.rad && box.radDepth && item.rad[1] + 25 > box.radDepth) return `Radiator is too thick for the ${box.name}`;
  }
  if (key === 'psu' && item.watts < psuNeeded(s)) return 'Not enough power for this build';
  return '';
}

/* Swap dependent parts after a change (closest price that fits) and describe what happened */
function resolve(s) {
  const notes = [];
  for (const [key, label] of [['gpu', 'Graphics card'], ['board', 'Motherboard'], ['cooler', 'Cooling'], ['psu', 'Power supply']]) {
    const fits = i => !blocked(s, key, i) && (key !== 'board' || i.socket === get(s, 'cpu').socket);
    const old = get(s, key);
    if (fits(old)) continue;
    const next = PARTS.find(p => p.key === key).items.filter(fits).sort((a, b) => Math.abs(a.price - old.price) - Math.abs(b.price - old.price))[0];
    if (!next) continue;
    s[key] = next.id;
    notes.push(`${label} changed to ${next.name} to fit your other parts.`);
  }
  return notes.join(' ');
}

/* ---------- The PC drawing: built from the chosen parts ---------- */
let drawn = 0, noticeTimer;
function drawPC(s) {
  const id = 'pc' + (++drawn);
  const on = s.light !== 'off', c = get(s, 'light').color, gpu = get(s, 'gpu');
  const white = s.finish === 'white', box = get(s, 'case'), aio = get(s, 'cooler'), pano = box.look.front === 'glass', small = box.board === 'mATX';
  const T = small ? 125 : 40;
  const frame = white ? '#eef1ef' : '#1d2426', edge = white ? '#ffffff' : '#5d6b6e';
  const face = white ? '#cfd6d3' : '#12181a', inside = white ? '#c3cdc9' : '#0d1315';
  const metal = white ? '#e6ebe8' : '#2b3538', metal2 = white ? '#b4c0bb' : '#1b2325';
  const ring = on ? c : '#52676a';

  const fan = (x, y, r) => {
    let blades = '';
    for (let a = 0; a < 360; a += 360 / 7) blades += `<path transform="rotate(${a})" d="M0 ${-r * .26}Q${r * .5} ${-r * .42} ${r * .3} ${-r * .84}Q${-r * .06} ${-r * .8} ${-r * .12} ${-r * .24}Z"/>`;
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#0a1012"/><circle r="${r * .86}" fill="${ring}" opacity="${on ? .3 : .08}"/>
      <g fill="${white ? '#dfe6e3' : '#374447'}">${blades}</g><circle r="${r * .27}" fill="${metal2}"/><circle r="${r * .93}" fill="none" stroke="${ring}" stroke-width="${r * .1}"/></g>`;
  };

  const top = T + 58, cx = 165, cy = top + 78, gy = 362;
  /* Cooler */
  let cooler;
  if (aio.air) {
    cooler = `<rect x="${cx - 52}" y="${cy - 52}" width="104" height="104" rx="4" fill="${metal2}"/>` +
      `<path d="M${cx - 52} ${cy - 44}h104M${cx - 52} ${cy + 44}h104" stroke="${edge}" opacity=".5"/>` + fan(cx, cy, 45);
  } else {
    const w = aio.fans === 3 ? 282 : 190, x0 = 78, n = aio.fans;
    let slots = '';
    for (let i = 0; i < n; i++) slots += `<rect x="${x0 + 6 + i * (w - 4) / n}" y="${T + 41}" width="${w / n - 10}" height="9" rx="3" fill="${ring}" opacity="${on ? .95 : .5}"/>`;
    cooler = `<rect x="${x0}" y="${T + 20}" width="${w}" height="18" rx="3" fill="${metal}"/><rect x="${x0}" y="${T + 38}" width="${w}" height="15" rx="3" fill="${metal2}"/>${slots}
      <g fill="none" stroke="${white ? '#f4f6f5' : '#050809'}" stroke-width="10" stroke-linecap="round"><path d="M${cx + 24} ${cy - 12}C${cx + 72} ${cy - 30} ${cx + 66} ${T + 70} ${cx + 64} ${T + 52}"/><path d="M${cx + 24} ${cy + 12}C${cx + 104} ${cy + 6} ${cx + 88} ${T + 80} ${cx + 86} ${T + 52}"/></g>
      <circle cx="${cx}" cy="${cy}" r="38" fill="${metal2}"/><circle cx="${cx}" cy="${cy}" r="30" fill="#0a1012" stroke="${ring}" stroke-width="5"/>
      <path d="M${cx - 13} ${cy + 9}l9-18 8 12 5-7 5 13" fill="none" stroke="${ring}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  /* Memory */
  let ram = '';
  for (let i = 0; i < 2; i++) ram += `<rect x="${256 + i * 18}" y="${top + 26}" width="11" height="104" rx="2" fill="${metal}"/><rect x="${256 + i * 18}" y="${top + 26}" width="11" height="${{ 32: 26, 64: 44, 96: 62 }[get(s, 'ram').gb]}" rx="2" fill="${ring}"/>`;
  /* Graphics card */
  const L = Math.min(290, gpu.size[0] * .82);
  let gpuFans = '';
  for (let i = 0; i < gpu.fans; i++) gpuFans += `<ellipse cx="${72 + L * (i + .5) / gpu.fans}" cy="${gy + 60}" rx="${L / gpu.fans * .4}" ry="5" fill="#050809"/>`;
  const card = `<rect x="66" y="${gy - 4}" width="8" height="70" fill="${edge}"/><rect x="72" y="${gy}" width="${L}" height="58" rx="6" fill="${metal}"/>
    <path d="M72 ${gy + 40}h${L * .42}l18-20h${L * .58 - 18}v32a6 6 0 0 1-6 6H78a6 6 0 0 1-6-6z" fill="${metal2}"/>
    <path d="M80 ${gy + 1.5}h${L - 14}" stroke="${edge}" stroke-width="2"/>${gpuFans}
    <rect x="${72 + L * .5}" y="${gy + 32}" width="${L * .42}" height="5" rx="2.5" fill="${ring}"/>
    <text x="86" y="${gy + 26}" font-size="15" font-weight="600" fill="${white ? '#1d2a2c' : '#e4ecea'}">${gpu.tag.replace(/^(GEFORCE|RADEON) /, '')}</text>`;
  /* Case fans */
  const ys = small ? [205, 285] : [135, 220, 305];
  const sideFans = pano ? ys.map(y => fan(343, y, 36)).join('')
    : ys.map(y => `<rect x="356" y="${y - 36}" width="20" height="72" rx="4" fill="${metal2}"/><rect x="354" y="${y - 32}" width="4" height="64" rx="2" fill="${ring}"/>`).join('');
  /* Front face */
  const fy = small ? [215, 325, 435] : [145, 290, 435];
  const front = pano
    ? `<path d="M408 ${T + 14}l72 24V518l-72 26z" fill="${inside}"/>` + fy.map(y => `<g transform="translate(444 ${y}) scale(.5 1)">${fan(0, 0, 58)}</g>`).join('') + `<path d="M408 ${T + 14}l36 12L408 ${T + 230}z" fill="#fff" opacity=".1"/>`
    : `<path d="M412 ${T + 24}l62 21V508l-62 22z" fill="url(#${id}m)"/>` + (on ? `<path d="M412 ${T + 24}l62 21V508l-62 22z" fill="${c}" opacity=".12"/>` : '');

  return `<svg viewBox="0 0 520 600" role="img" aria-label="${box.name} PC in ${get(s, 'finish').name.toLowerCase()} with ${gpu.name}, lighting ${get(s, 'light').name.toLowerCase()}" font-family="Archivo, Arial, sans-serif">
    <defs>
      <radialGradient id="${id}g"><stop offset="0" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}s" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <pattern id="${id}m" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${face}"/><circle cx="3.5" cy="3.5" r="1.9" fill="${white ? '#7d8b87' : '#3c494c'}"/></pattern>
      <clipPath id="${id}c"><rect x="54" y="${T + 14}" width="332" height="532" rx="4"/></clipPath>
    </defs>
    ${on ? `<ellipse cx="260" cy="300" rx="260" ry="300" fill="url(#${id}g)"/>` : ''}
    <path d="M30 572h390l92-34-40-14H70z" fill="#041a1d" opacity=".45"/>
    <path d="M400 ${T}l90 30V528l-90 32z" fill="${face}"/><path d="M400 ${T}l90 30V528" fill="none" stroke="${edge}" stroke-width="2"/>
    ${front}
    <rect x="58" y="558" width="50" height="14" rx="3" fill="${metal2}"/><rect x="334" y="558" width="50" height="14" rx="3" fill="${metal2}"/>
    <rect x="40" y="${T}" width="360" height="520" rx="8" fill="${frame}" ${small ? `style="height:${560 - T}px"` : ''}/>
    <path d="M46 ${T + 1.5}h352" stroke="${edge}" stroke-width="2.5"/>
    <g clip-path="url(#${id}c)">
      <rect x="54" y="${T + 14}" width="332" height="${532 - T}" fill="${inside}"/>
      ${on ? `<ellipse cx="220" cy="${T + 170}" rx="240" ry="230" fill="url(#${id}g)"/>` : ''}
      <rect x="72" y="${top}" width="232" height="${456 - top}" rx="4" fill="${white ? '#26363a' : '#182326'}" stroke="${white ? '#7d8b87' : '#3a484b'}"/>
      <path d="M78 ${top + 6}h26v${gy - top - 40}h-26z" fill="${metal}"/><path d="M110 ${top + 8}h100v14h-100z" fill="${metal}"/>
      <g fill="none" stroke="#3d5357" stroke-width="1.5"><path d="M220 ${top + 150}h34l14 14v18M116 ${gy - 22}h70l10 10M206 ${gy - 22}h80"/></g>
      <rect x="120" y="${gy - 32}" width="${{ 1: 74, 2: 96, 4: 118 }[get(s, 'ssd').tb]}" height="17" rx="3" fill="${metal}"/>
      <rect x="86" y="438" width="180" height="7" rx="2" fill="#0a1012"/>
      ${sideFans}${ram}${cooler}${card}
      <rect x="54" y="470" width="332" height="80" fill="${metal2}"/><path d="M54 471h332" stroke="${ring}" stroke-width="${on ? 3 : 1}"/>
      <text x="80" y="517" font-size="18" font-weight="600" fill="${white ? '#1d2a2c' : '#aebcbc'}">${get(s, 'psu').watts} W</text>
      <g fill="${white ? '#8b9995' : '#0a1012'}">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${246 + i * 18}" y="492" width="8" height="34" rx="4"/>`).join('')}</g>
      <path d="M54 ${T + 14}h170L54 ${T + 330}z" fill="url(#${id}s)" opacity=".6"/>
    </g>
    <rect x="54" y="${T + 14}" width="332" height="${532 - T}" rx="4" fill="none" stroke="${edge}" opacity=".6"/>
  </svg>`;
}

/* ---------- Steps: the order people build in. Parts must have the same key in the catalogue ---------- */
const STEPS = [
  { key: 'case', name: 'Case', noun: 'case', title: 'Pick a case', tip: 'This sets what fits. Everything you see next is checked against it.' },
  { key: 'gpu', name: 'Graphics', noun: 'card', title: 'Choose a graphics card', tip: 'The part that matters most for games.' },
  { key: 'cpu', name: 'Processor', noun: 'processor', title: 'Choose a processor', tip: 'We match the motherboard to it.' },
  { key: 'board', name: 'Motherboard', noun: 'motherboard', title: 'Choose a motherboard', tip: 'These all fit your case and processor.' },
  { key: 'cooler', name: 'Cooling', noun: 'cooler', title: 'Choose the cooling', tip: 'Air is simple. Liquid is quieter under load.' },
  { key: 'ram', name: 'Memory', noun: 'memory', title: 'Choose the memory', tip: '32 GB is plenty for games. Go higher for video and 3D.' },
  { key: 'ssd', name: 'Storage', noun: 'drive', title: 'Choose the storage', tip: 'Big games now take 100 GB or more each.' },
  { key: 'psu', name: 'Power', noun: 'power supply', title: 'Choose a power supply', tip: 'Anything too weak for your build is switched off.' },
  { key: 'light', name: 'Lighting', noun: 'lighting', title: 'Pick your light', tip: 'It lights the PC, and this page with it.' },
  { key: 'os', name: 'Windows', noun: 'choice', title: 'Add Windows', tip: 'Installed and updated, or leave the drive empty.' },
  { key: 'done', name: 'Your build', title: 'That’s your PC', tip: 'Choose any part to change it.' }
];
const stepOf = key => STEPS.findIndex(s => s.key === key);

/* ---------- Page state ---------- */
let state = load('kw-build', null);
if (!valid(state)) state = { ...START };
resolve(state);
let step = 0;
const done = new Set(); // steps the visitor chose or kept on this visit
let cart = load('kw-cart', []);
cart = Array.isArray(cart) ? cart.filter(valid) : [];
let viewer = null, stills = null; // 3D view and part pictures, once loaded; without WebGL the drawing stays
const chosenParts = (s = state) => Object.fromEntries(PARTS.map(p => [p.key, get(s, p.key)]));
const PARTS_INSIDE = ['gpu', 'cpu', 'board', 'cooler', 'ram', 'ssd', 'psu']; // steps where the camera moves in close
const HINT = 'Drag to turn. Click a part to change it.';
const HIDDEN = { cpu: 'The cooler is hidden so you can see the processor.', board: 'Cooler and graphics card are hidden so you can see the motherboard.', ssd: 'The cooler is hidden so you can see the drive.' };

/* ---------- Drawing the page ---------- */
$('track').style.setProperty('--n', STEPS.length);
$('track').innerHTML = STEPS.map((s, i) => `<li style="--i:${i}"><button type="button" data-step="${i}"><b>${s.name}</b><small></small></button></li>`).join('');
$('finish').innerHTML = PARTS.find(p => p.key === 'finish').items.map(o =>
  `<label class="pill" style="--c:${o.color}"><input type="radio" name="finish" value="${o.id}"><i></i>${o.name}</label>`).join('');
$('light-dots').innerHTML = PARTS.find(p => p.key === 'light').items.map(o =>
  `<label class="${o.id}" style="--c:${o.color}" title="${o.name}"><input type="radio" name="quick-light" value="${o.id}" aria-label="${o.name}"><i></i></label>`).join('');
$('trio').innerHTML = BUILDS.map((b, i) => `<article style="--c:${get(b.set, 'light').color}"><div class="shot">${drawPC(b.set)}</div><h3>${b.name}</h3><p>${b.text}</p>
  <ul>${['case', 'gpu', 'cpu', 'ram'].map(k => `<li>${get(b.set, k).name}</li>`).join('')}</ul>
  <div class="row"><b>${euro(price(b.set))}</b><button class="btn" type="button" data-build="${i}">Open ${b.name}</button></div></article>`).join('');

function drawTrack() {
  const s = STEPS[step], last = s.key === 'done';
  done.delete('done');
  if (STEPS.slice(0, -1).every(x => done.has(x.key))) done.add('done');
  document.querySelectorAll('#track li').forEach((li, i) => {
    const key = STEPS[i].key, ok = done.has(key);
    li.className = ok ? 'done' : '';
    li.firstChild.toggleAttribute('aria-current', i === step);
    li.querySelector('small').textContent = !ok ? '' : key === 'done' ? 'Ready to order' : get(state, key).name;
  });
  /* The main button says what it does: keep the suggested part, or move on */
  const after = STEPS[step + 1]?.name.toLowerCase().replace('windows', 'Windows').replace('your build', 'overview');
  $('next').textContent = last ? 'Add to cart' : done.has(s.key) ? `Next: ${after}` : `Keep this ${s.noun}`;
  $('reset').textContent = last ? 'Start over' : `Reset ${s.noun}`;
  $('reset').hidden = !last && !done.has(s.key) && state[s.key] === START[s.key];
}

/* Draw the options of the current step; update() then fills in prices and what fits */
function drawStep() {
  const s = STEPS[step], p = PARTS.find(x => x.key === s.key);
  $('step-title').textContent = s.title;
  $('step-tip').textContent = s.tip;
  $('finish').hidden = s.key !== 'case';
  $('back').disabled = step === 0;
  const pictured = !['light', 'os'].includes(s.key);
  $('rail').classList.toggle('list', !p);
  $('rail').innerHTML = !p ? '<div class="sheet" id="sheet"></div>' : p.items.map(o => `<label class="opt ${pictured || o.color ? '' : 'plain'}" id="row-${o.id}">
    <input type="radio" name="${p.key}" id="in-${p.key}-${o.id}" value="${o.id}">
    ${pictured ? '<span class="pic"></span>' : o.color ? `<span class="pic"><i style="--c:${o.color}"></i></span>` : ''}<b>${o.name}</b><small></small><em></em></label>`).join('');
  $('rail').setAttribute('aria-label', s.title);
  $('rail').scrollLeft = 0;
  drawTrack();
  $('viewer-note').textContent = HIDDEN[s.key] ?? HINT;
}

function update(note = '') {
  const key = STEPS[step].key, p = PARTS.find(x => x.key === key);
  if (viewer) viewer.show(chosenParts());
  else $('view').innerHTML = drawPC(state);
  if (p) {
    const chosen = get(state, key);
    for (const o of p.items) {
      const row = $('row-' + o.id), input = row.querySelector('input'), why = blocked(state, key, o);
      row.hidden = key === 'board' && o.socket !== get(state, 'cpu').socket;
      input.checked = o === chosen;
      input.disabled = !!why;
      row.querySelector('small').textContent = why || o.note || '';
      const diff = o.price - chosen.price;
      row.querySelector('em').textContent = why ? '' : o === chosen ? (o.price ? euro(o.price) : 'Included') : diff === 0 ? 'Same price' : (diff > 0 ? '+' : '−') + euro(Math.abs(diff));
    }
    const shown = p.items.filter(o => !$('row-' + o.id).hidden).length;
    $('rail').style.setProperty('--cols', shown > 5 ? Math.ceil(shown / 2) : shown); // more than five options: two rows
    pictures();
  } else {
    $('sheet').innerHTML = STEPS.slice(0, -1).map((s, i) => { const o = get(state, s.key);
      return `<button type="button" data-step="${i}"><span>${s.name}${done.has(s.key) ? '' : ' (our suggestion)'}</span><b>${o.name}${s.key === 'case' ? ', ' + get(state, 'finish').name.toLowerCase() : ''}</b><em>${o.price ? euro(o.price) : 'Included'}</em></button>`; }).join('')
      + `<button type="button" disabled style="cursor:default"><span>Assembly and testing</span><b>By hand, 24-hour test</b><em>${euro(ASSEMBLY)}</em></button>`;
  }
  $('finish').querySelectorAll('input').forEach(i => { i.checked = i.value === state.finish; });
  const watts = get(state, 'psu').watts, light = get(state, 'light');
  $('light-dots').querySelectorAll('input').forEach(i => { i.checked = i.value === light.id; });
  $('light-name').textContent = light.name;
  document.documentElement.style.setProperty('--glow', light.id === 'off' ? '#c3cad8' : light.color);
  $('power-text').textContent = `${peak(state)} of ${watts} W`;
  $('power-bar').style.width = Math.min(100, peak(state) / watts * 100) + '%';
  $('total').textContent = $('dock-total').textContent = euro(price(state));
  $('notice').textContent = note;
  clearTimeout(noticeTimer);
  if (note) noticeTimer = setTimeout(() => { $('notice').textContent = ''; }, 7000);
  save('kw-build', state);
  place();
}

/* A 3D picture for every option, made one at a time so the page stays smooth */
const shots = new Map();
let run = 0;
async function pictures() {
  const mine = ++run, key = STEPS[step].key;
  if (!stills) return;
  for (const o of PARTS.find(p => p.key === key).items) {
    const pic = $('row-' + o.id)?.querySelector('.pic');
    if (!pic || $('row-' + o.id).hidden || !stills.can(key)) continue;
    const lit = o.look?.lit || o.look?.fans?.lit, id = [key, o.id, ['case', 'cooler'].includes(key) && state.finish, lit && state.light].join();
    if (!shots.has(id)) {
      await new Promise(r => setTimeout(r, 30));
      if (mine !== run) return;
      shots.set(id, stills.part(key, o, chosenParts()));
    }
    if (pic.dataset.id !== id) { pic.dataset.id = id; pic.innerHTML = `<img src="${shots.get(id)}" alt="">`; }
  }
}

/* Scroll a row sideways to one of its items, without moving the page */
function centre(row, item) {
  if (item) row.scrollLeft += item.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - item.offsetWidth) / 2;
}
/* The view buttons light up when what they name is on */
function viewButtons() {
  $('view-panel').setAttribute('aria-pressed', !!viewer?.panel);
  $('view-explode').setAttribute('aria-pressed', !!viewer?.exploded);
}
function go(i, { focus = true, note = '' } = {}) {
  step = Math.max(0, Math.min(STEPS.length - 1, i));
  drawStep();
  update(note);
  document.querySelector('.stage').classList.toggle('inside', PARTS_INSIDE.includes(STEPS[step].key));
  viewer?.look(STEPS[step].key);
  viewButtons();
  centre($('rail'), $('rail').querySelector('input:checked')?.closest('.opt'));
  centre($('track'), $('track').children[step]);
  place();
  if (focus) $('step-title').focus({ preventScroll: true });
}
/* Position bar under the options, only when they do not all fit */
function place() {
  const r = $('rail'), room = r.scrollWidth - r.clientWidth, thumb = $('pos').firstElementChild;
  $('pos').hidden = room < 8;
  r.classList.toggle('loose', room >= 8);
  r.classList.toggle('more-l', r.scrollLeft > 8);
  r.classList.toggle('more-r', r.scrollLeft < room - 8);
  thumb.style.width = r.clientWidth / r.scrollWidth * 100 + '%';
  thumb.style.left = r.scrollLeft / r.scrollWidth * 100 + '%';
}
/* Drag a row sideways with the mouse; touch already scrolls by itself */
function draggable(row) {
  let from = null, moved = false;
  row.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0 && row.scrollWidth > row.clientWidth) from = { x: e.clientX, left: row.scrollLeft }; });
  addEventListener('pointermove', e => {
    if (!from) return;
    if (!moved && Math.abs(e.clientX - from.x) > 5) { moved = true; row.classList.add('dragging'); }
    if (moved) row.scrollLeft = from.left + from.x - e.clientX;
  });
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { from = null; row.classList.remove('dragging'); });
  row.addEventListener('click', e => { if (moved && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true); // a drag is not a choice
  row.addEventListener('dragstart', e => e.preventDefault());
}

/* Apply a new build. Steps whose part had to change along are open again, so the visitor checks them */
function apply(next, note) {
  const before = { ...next };
  state = next;
  const swaps = resolve(state);
  for (const s of STEPS) if (before[s.key] !== state[s.key]) done.delete(s.key);
  drawTrack();
  update([note, swaps].filter(Boolean).join(' '));
}
function change(next) {
  done.add(STEPS[step].key);
  apply(next);
}
function resetPart() {
  const s = STEPS[step], next = { ...state, [s.key]: START[s.key] };
  if (s.key === 'case') next.finish = START.finish;
  done.delete(s.key);
  apply(next, `Back to our suggested ${s.noun}.`);
  if (PARTS_INSIDE.includes(s.key)) { viewer?.look(s.key); viewButtons(); }
}
/* Start over asks once more on the button itself */
function startOver(button) {
  if (!button.dataset.sure) {
    button.dataset.sure = 1;
    button.textContent = 'Clear my build?';
    setTimeout(() => { delete button.dataset.sure; if (button.id === 'restart') button.textContent = 'Start over'; else drawTrack(); }, 3500);
    return;
  }
  done.clear();
  state = { ...START };
  go(0, { focus: false, note: 'Fresh start. Pick a case first.' });
}

function updateCart() {
  $('cart-count').textContent = cart.length;
  $('cart-items').innerHTML = cart.length ? cart.map((s, i) => `<div class="item"><div class="row"><b>${get(s, 'case').name}, ${get(s, 'finish').name.toLowerCase()}</b><b>${euro(price(s))}</b></div>
    <p>${['gpu', 'cpu', 'board', 'ram', 'ssd', 'cooler', 'psu', 'os'].map(k => get(s, k).name).join(', ')}</p>
    <button class="pill" type="button" data-edit="${i}">Edit</button> <button class="pill" type="button" data-remove="${i}">Remove</button></div>`).join('')
    : '<p class="empty">Nothing here yet. Build a PC and add it to your cart.</p>';
  $('cart-foot').hidden = !cart.length;
  $('cart-total').textContent = euro(cart.reduce((sum, s) => sum + price(s), 0));
  $('checkout-note').textContent = '';
  save('kw-cart', cart);
}

/* ---------- Events ---------- */
const openBuild = (set, note) => { state = { ...set }; resolve(state); STEPS.forEach(s => done.add(s.key)); go(STEPS.length - 1, { focus: false, note }); scrollTo({ top: 0 }); };
const addToCart = () => { cart.push({ ...state }); updateCart(); $('cart').showModal(); };

$('rail').addEventListener('change', e => change({ ...state, [e.target.name]: e.target.value }));
/* Clicking the option that is already selected counts as picking it too */
$('rail').addEventListener('click', e => { if (e.target.matches('input')) { done.add(STEPS[step].key); drawTrack(); } });
$('rail').addEventListener('submit', e => e.preventDefault());
$('rail').addEventListener('scroll', place, { passive: true });
addEventListener('resize', place);
$('finish').addEventListener('change', e => change({ ...state, finish: e.target.value }));
/* Colour buttons on the 3D view: the same choice as the Lighting step, from any step */
$('lights').addEventListener('change', e => { done.add('light'); apply({ ...state, light: e.target.value }); });
for (const id of ['track', 'rail']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) go(+b.dataset.step); });
draggable($('rail'));
draggable($('track'));
/* Click or drag the position bar */
const jump = e => { const b = $('pos').getBoundingClientRect(), r = $('rail'); r.scrollLeft = (e.clientX - b.left) / b.width * r.scrollWidth - r.clientWidth / 2; };
$('pos').addEventListener('pointerdown', e => { $('pos').setPointerCapture(e.pointerId); $('rail').classList.add('dragging'); jump(e); });
$('pos').addEventListener('pointermove', e => { if ($('pos').hasPointerCapture(e.pointerId)) jump(e); });
$('pos').addEventListener('lostpointercapture', () => $('rail').classList.remove('dragging'));
$('back').addEventListener('click', () => go(step - 1));
$('next').addEventListener('click', () => {
  if (STEPS[step].key === 'done') return addToCart();
  done.add(STEPS[step].key);
  go(step + 1);
});
$('reset').addEventListener('click', e => STEPS[step].key === 'done' ? startOver(e.currentTarget) : resetPart());
$('restart').addEventListener('click', e => startOver(e.currentTarget));
$('trio').addEventListener('click', e => { const b = e.target.closest('[data-build]'); if (b) openBuild(BUILDS[b.dataset.build].set, `${BUILDS[b.dataset.build].name} is on the stage. Change anything you like.`); });
$('add').addEventListener('click', addToCart);
$('dock-add').addEventListener('click', addToCart);
$('open-cart').addEventListener('click', () => $('cart').showModal());
$('close-cart').addEventListener('click', () => $('cart').close());
$('cart').addEventListener('click', e => {
  if (e.target === $('cart')) return $('cart').close();
  const { edit, remove } = e.target.dataset;
  if (remove !== undefined) { cart.splice(+remove, 1); updateCart(); }
  if (edit !== undefined) { const [s] = cart.splice(+edit, 1); updateCart(); $('cart').close(); openBuild(s, 'Taken out of your cart for editing. Add it again when you are done.'); }
});
/* Connect your payment provider here */
$('checkout').addEventListener('click', () => { $('checkout-note').textContent = "Checkout isn't connected yet. This is a front-page demo."; });

go(step, { focus: false });
updateCart();

/* ---------- 3D: loaded right after the page ---------- */
async function start3D() {
  try {
    const { createViewer, createStills } = await import('./viewer.js');
    const v = await createViewer($('view'), { onPick: key => { if (stepOf(key) >= 0) go(stepOf(key), { focus: false }); } });
    v.show(chosenParts());
    $('view').replaceChildren(v.canvas);
    v.start();
    viewer = v;
    v.look(STEPS[step].key);
    $('viewer-bar').hidden = false;
    $('view-panel').addEventListener('click', () => { v.setPanel(!v.panel); viewButtons(); });
    $('view-explode').addEventListener('click', () => { v.setExploded(!v.exploded); viewButtons(); });
    $('view-reset').addEventListener('click', () => { v.reset(); viewButtons(); $('viewer-note').textContent = HINT; });
    await new Promise(r => setTimeout(r, 200));
    const maker = await createStills();
    for (const [i, el] of document.querySelectorAll('.shot').entries()) {
      const s = BUILDS[i].set;
      el.innerHTML = `<img src="${maker.build(chosenParts(s), 640, 660)}" alt="${get(s, 'case').name} with ${get(s, 'gpu').name}">`;
    }
    stills = maker;
    v.show(chosenParts()); // finish and lighting are shared with the pictures, so set them back
    if (PARTS.some(p => p.key === STEPS[step].key)) pictures();
  } catch (e) { console.warn('3D view not available, keeping the drawing.', e); $('viewer-note').textContent = ''; }
}
start3D();
}
