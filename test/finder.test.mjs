import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { findPlaces, findPin, nearest, km } from "../site/finder.js";
const load = async (f) => JSON.parse(await readFile(new URL("../site/" + f, import.meta.url)));
const stores = await load("stores.json"), places = await load("places.json");
const top = (q, kind) => nearest(stores, findPlaces(places, q)[0], kind, 1)[0].name;

test("every store is complete", () => {
  for (const s of stores) {
    assert.ok(s.name && s.address && ["showroom", "partner"].includes(s.kind), s.name);
    assert.ok(s.lat > 8 && s.lat < 36 && s.lon > 54 && s.lon < 98, s.name);
    if (s.phone) assert.match(s.phone, /^\+(91[6-9]\d{9}|971\d{9})$/, s.name);
  }
});
test("distance", () => assert.ok(Math.abs(km({ lat: 11.258, lon: 75.78 }, { lat: 9.98, lon: 76.28 }) - 152) < 5));
test("pincode lookup", () => { assert.ok(findPin(places.pins, "673638")); assert.equal(findPin(places.pins, "999999"), null); });
for (const [q, name] of [["682024", "Kochi"], ["560100", "M5 ECity"], ["600042", "Phoenix Markcity Chennai"], ["600014", "Express Avenue"], ["Thiruvananthapuram", "Trivandrum"], ["trivandrum", "Trivandrum"], ["Dubai", "BurJuman"], ["Lucknow", "Lucknow"], ["Kottayam", "Kottayam"], ["Dehradun", "Dehradun"], ["Gurgaon", "Airia"], ["Vijayawada", "PVP"]])
  test(`showroom near ${q}`, () => assert.ok(top(q, "showroom").includes(name), top(q, "showroom")));
for (const [q, name] of [["Kondotty", "Kondotty"], ["kondoty", "Kondotty"], ["Nilambur, Malappuram", "Nilambur"], ["Kattappana", "Kattappana"], ["Hosur", "Hosur"], ["Mananthavady", "Manathavadi"], ["Pattambi", "Pattambi"], ["Perinthalmanna", "Perintalmanna"]])
  test(`partner near ${q}`, () => assert.ok(top(q, "partner").includes(name), top(q, "partner")));
test("unknown place", () => assert.deepEqual(findPlaces(places, "xqzvbn"), []));
