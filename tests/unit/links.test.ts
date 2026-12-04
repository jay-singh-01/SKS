// node --test tests/unit : link builders and the "Ask on WhatsApp" fallback chain.
import { test } from "node:test";
import assert from "node:assert/strict";
import { askLink, directionsUrl, displayPhone, mapsPlaceUrl, waUrl } from "../../app/lib/links.ts";
import { stores } from "../../content/stores.ts";

const byId = (id: string) => stores.find((s) => s.id === id)!;

test("Maps and directions URLs carry coordinates and the place ID", () => {
  const s = byId("anantapur");
  assert.equal(mapsPlaceUrl(s), "https://www.google.com/maps/search/?api=1&query=14.679418%2C77.5998952&query_place_id=ChIJ1dtedJVLsTsRNmZexi_DIvg");
  assert.equal(directionsUrl(s), "https://www.google.com/maps/dir/?api=1&destination=14.679418%2C77.5998952&destination_place_id=ChIJ1dtedJVLsTsRNmZexi_DIvg");
});

test("WhatsApp messages are URL-encoded and numbers are digits only", () => {
  const url = waUrl("+91 94402 51581", "Namaste! I saw Katan Silk Saree (Banarasi, ref vandana-katan-silk-saree) & more?");
  assert.ok(url.startsWith("https://wa.me/919440251581?text="));
  assert.equal(decodeURIComponent(url.split("text=")[1]), "Namaste! I saw Katan Silk Saree (Banarasi, ref vandana-katan-silk-saree) & more?");
  assert.ok(!url.includes(" ") && url.includes("%26"));
});

test("displayPhone formats mobiles and landlines", () => {
  assert.equal(displayPhone("+919440251581"), "+91 94402 51581");
  assert.equal(displayPhone("+918554276374"), "08554 276374");
});

test("askLink: store's own WhatsApp, else any WhatsApp, else call, else directions", () => {
  const raichur = byId("raichur");
  // Raichur has no WhatsApp or phone: falls through to the first store in the list with WhatsApp (Nandyal).
  const a = askLink(raichur, stores, "hi");
  assert.equal(a.kind, "wa");
  assert.equal(a.store.id, "nandyal");
  // With no WhatsApp anywhere, call the first store with a phone.
  const noWa = stores.map((s) => ({ ...s, whatsapp: "" }));
  const b = askLink(noWa[0], noWa, "hi");
  assert.equal(b.kind, "tel");
  assert.equal(b.store.id, "adoni");
  // With nothing at all, directions to the preferred store.
  const bare = stores.map((s) => ({ ...s, whatsapp: "", phone: "" }));
  const c = askLink(bare[2], bare, "hi");
  assert.equal(c.kind, "dir");
  assert.equal(c.store.id, "kurnool");
});

test("no store uses magicpin's enquiry number", () => {
  for (const s of stores) {
    assert.ok(!s.phone.includes("8796576868") && !s.whatsapp.includes("8796576868"), s.id);
  }
});
