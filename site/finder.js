// Place lookup and nearest-store search. Runs in the browser; no location leaves the device.
const rad = Math.PI / 180;
export function km(a, b) {
  const x = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

/** Each pincode is 16 digits: 6 for the code, 5 for latitude x 1000, 5 for longitude x 1000. */
export function findPin(pins, code) {
  let lo = 0, hi = pins.length / 16 - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, at = pins.slice(mid * 16, mid * 16 + 6);
    if (at === code) return { name: code, area: "", lat: +pins.slice(mid * 16 + 6, mid * 16 + 11) / 1000, lon: +pins.slice(mid * 16 + 11, mid * 16 + 16) / 1000 };
    if (at < code) lo = mid + 1; else hi = mid - 1;
  }
  return null;
}

// Indian place names have many English spellings. This makes the common ones equal.
export const key = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "")
  .replace(/zh/g, "l").replace(/([tdkgbpcs])h/g, "$1").replace(/oo|ou/g, "u").replace(/ee|ea/g, "i")
  .replace(/y/g, "i").replace(/w/g, "v").replace(/ck/g, "k").replace(/(.)\1+/g, "$1");

function near1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}

/** Returns possible places, best first. */
export function findPlaces(data, query, limit = 5) {
  const pin = query.replace(/\s/g, "").match(/[1-9]\d{5}/);
  if (pin) { const p = findPin(data.pins, pin[0]); if (p) return [p]; }
  // "Kondotty, Malappuram": the first part is the place, the rest narrows it down.
  const [first, ...rest] = query.replace(/\d+/g, " ").split(",").map(key).filter(Boolean);
  if (!first || first.length < 3) return [];
  const area = rest.join("");
  const hits = [];
  for (const [name, where, lat, lon, rank] of data.places) {
    const k = key(name);
    let s = k === first ? 100 : first.length >= 4 && k.startsWith(first) ? 60 - Math.min(20, k.length - first.length)
      : first.length >= 5 && near1(k, first) ? 45 : 0;
    if (!s) continue;
    if (area && (area.includes(key(where)) || key(where).includes(area))) s += 50;
    hits.push({ name, area: where, lat, lon, s: s + rank * 3 });
  }
  hits.sort((a, b) => b.s - a.s);
  const out = [];
  for (const h of hits) {
    if (out.length === limit) break;
    if (!out.some((o) => km(o, h) < 15)) out.push(h);
  }
  return out;
}

export const nearest = (stores, at, kind, n) => stores.filter((s) => s.kind === kind)
  .map((s) => ({ ...s, km: km(at, s) })).sort((a, b) => a.km - b.km).slice(0, n);

export const distanceText = (d) => (d < 2 ? "Within about 2 km" : `About ${Math.round(d)} km`);
export const mapsLink = (s) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${s.name}, ${s.address}`);
