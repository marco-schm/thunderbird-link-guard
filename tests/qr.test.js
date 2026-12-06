const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const qr = require("../qr.js");

const EPC = ["BCD", "002", "1", "SCT", "BELADEBEXXX", "Max Muster", "DE02120300000000202051",
  "EUR12.34", "", "", "Rechnung 4711"].join("\n");

test("a QR code with a web address is a link", () => {
  assert.deepEqual(qr.classify("https://login.example.org/auth?x=1"),
    { kind: "web", url: "https://login.example.org/auth?x=1" });
  assert.deepEqual(qr.classify("  HTTP://EXAMPLE.ORG/  "), { kind: "web", url: "HTTP://EXAMPLE.ORG/" });
});

// Phone cameras open these as websites too, so they must not pass as plain text.
test("a bare hostname with an optional path counts as a web address", () => {
  assert.deepEqual(qr.classify("www.example.org"), { kind: "web", url: "https://www.example.org" });
  assert.deepEqual(qr.classify("example.org/track/4711"), { kind: "web", url: "https://example.org/track/4711" });
  assert.deepEqual(qr.classify("bücher.example"), { kind: "web", url: "https://bücher.example" });
});

test("other QR contents are not links", () => {
  for (const text of ["mailto:info@example.org", "tel:+4930123456", "WIFI:T:WPA;S:Office;P:secret;;",
    "info@example.org", "Hello world", "https://example.org/a b", "", "x".repeat(5000), 42, null]) {
    assert.deepEqual(qr.classify(text), { kind: "other" }, String(text).slice(0, 40));
  }
});

test("an EPC payment code shows recipient, IBAN and amount", () => {
  assert.deepEqual(qr.classify(EPC), { kind: "payment", name: "Max Muster",
    iban: "DE02 1203 0000 0000 2020 51", amount: "EUR 12.34" });
  assert.equal(qr.classify(EPC.replace("EUR12.34", "")).amount, "");
  assert.equal(qr.classify(EPC.replace("Max Muster", "Max‮Muster\u0007")).name, "MaxMuster");
});

test("an EPC code without a valid IBAN or recipient is not a payment", () => {
  assert.equal(qr.classify(EPC.replace("DE02120300000000202051", "not an iban")).kind, "other");
  assert.equal(qr.classify(EPC.replace("Max Muster", "")).kind, "other");
  assert.equal(qr.classify(EPC.replace("SCT", "XYZ")).kind, "other");
});

test("images are read at a bounded size", () => {
  assert.equal(qr.readSize(20, 400), null);
  assert.equal(qr.readSize(0, 0), null);
  assert.equal(qr.readSize(NaN, 300), null);
  assert.deepEqual(qr.readSize(300, 200), { width: 300, height: 200 });
  assert.deepEqual(qr.readSize(4000, 3000), { width: 2048, height: 1536 });
  assert.deepEqual(qr.readSize(1000, 8000), { width: 256, height: 2048 });
});

test("the background accepts only plain pixels of a bounded size", () => {
  const pixels = (width, height, length = width * height * 4) =>
    ({ width, height, data: new Uint8ClampedArray(length) });
  assert.equal(qr.validPixels(pixels(100, 50)), true);
  assert.equal(qr.validPixels(pixels(100, 50, 10)), false);
  assert.equal(qr.validPixels(pixels(2049, 50)), false);
  assert.equal(qr.validPixels(pixels(10, 50)), false);
  assert.equal(qr.validPixels({ width: 100, height: 50, data: new Uint8Array(20000) }), false);
  assert.equal(qr.validPixels({ width: "100", height: 50, data: new Uint8ClampedArray(20000) }), false);
  assert.equal(qr.validPixels(null), false);
});

test("decoder results are reduced to distinct, bounded texts", () => {
  const results = [{ isValid: true, text: "https://a.example/" }, { isValid: false, text: "https://b.example/" },
    { isValid: true, text: "https://a.example/" }, { isValid: true, text: "" }, { isValid: true, text: 7 },
    ...["c", "d", "e", "f"].map(name => ({ isValid: true, text: `https://${name}.example/` }))];
  assert.deepEqual(qr.cleanResults(results),
    ["https://a.example/", "https://c.example/", "https://d.example/", "https://e.example/"]);
  assert.deepEqual(qr.cleanResults("nope"), []);
  assert.equal(qr.cleanResults([{ isValid: true, text: "x".repeat(10000) }])[0].length, 4096);
});

// The reader is third-party code: it must be the documented upstream build, loaded only
// from the add-on, and allowed to compile WebAssembly but nothing from elsewhere.
test("the bundled QR reader matches the documented upstream files", () => {
  const readme = fs.readFileSync(path.join(__dirname, "../vendor/README.md"), "utf8");
  for (const file of ["zxing-reader.js", "zxing_reader.wasm"]) {
    const hash = crypto.createHash("sha256")
      .update(fs.readFileSync(path.join(__dirname, "../vendor/zxing", file))).digest("hex");
    assert.match(readme, new RegExp(`\`zxing/${file}\`[^\\n]*\`${hash}\``), file);
  }
});

test("the QR reader loads its WebAssembly from the add-on only", () => {
  const manifest = require("../manifest.json");
  assert.equal(manifest.content_security_policy.extension_pages,
    "script-src 'self' 'wasm-unsafe-eval'; upgrade-insecure-requests");
  const background = fs.readFileSync(path.join(__dirname, "../background.js"), "utf8");
  assert.match(background, /locateFile:[^}]*messenger\.runtime\.getURL\("vendor\/zxing\/zxing_reader\.wasm"\)/);
});
