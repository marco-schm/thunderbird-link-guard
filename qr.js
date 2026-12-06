"use strict";

// QR codes in message images. A QR code that leads to a website is a link the reader opens
// with a phone, past every check in Thunderbird. Link Guard reads the codes in images the
// message carries and treats a web destination like a link: the image is replaced until
// the destination is approved. This file holds the pure parts shared by the message page,
// the background and the tests.
(function (root) {
  // Work per message is bounded: at most this many images are read, each scaled down to
  // at most MAX_SIDE pixels on its longer side. Smaller images cannot hold a readable code.
  const MAX_IMAGES = 20;
  const MAX_SIDE = 2048;
  const MIN_SIDE = 21;
  const MAX_TEXT = 4096;
  const MAX_CODES = 4;

  // What a phone camera would do with the text of a code: open a website, or show
  // something else. Phones also open a bare "www.example.org" or "example.org/path", so a
  // text that is nothing but a hostname with an optional path counts as a website.
  const BARE_WEB = /^(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}]{2,63}(?:\/\S*)?$/u;

  // EPC069-12 ("GiroCode"): a SEPA credit transfer that banking apps fill in from the code.
  // Its recipient and IBAN are shown, because a changed IBAN is how invoice fraud works.
  function paymentOf(lines) {
    if (lines[0] !== "BCD" || !["001", "002"].includes(lines[1]) ||
        !["SCT", "INST"].includes(lines[3])) return null;
    const name = (lines[5] || "").trim().slice(0, 70);
    const iban = (lines[6] || "").replace(/\s+/g, "").toUpperCase();
    if (!name || !/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return null;
    const amount = /^([A-Z]{3})(\d{1,9}(?:\.\d{1,2})?)$/.exec((lines[7] || "").trim());
    return { kind: "payment", name, iban: iban.replace(/(.{4})(?=.)/g, "$1 "),
      amount: amount ? `${amount[1]} ${amount[2]}` : "" };
  }

  function classify(text) {
    if (typeof text !== "string" || !text || text.length > MAX_TEXT) return { kind: "other" };
    // A web address is then checked like a link's. Other text is never shown, except the
    // recipient and IBAN of a payment code, without control or invisible characters.
    const value = text.trim();
    if (/^https?:\/\//i.test(value)) {
      return /\s/.test(value) ? { kind: "other" } : { kind: "web", url: value };
    }
    if (!/[\s@:]/.test(value) && BARE_WEB.test(value)) return { kind: "web", url: `https://${value}` };
    const payment = paymentOf(value.split(/\r?\n/));
    if (payment) {
      return { ...payment, name: payment.name.replace(/[\p{Cc}\p{Cf}]/gu, "") };
    }
    return { kind: "other" };
  }

  // The size an image is read at: its own, or scaled down so the longer side is MAX_SIDE.
  function readSize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < MIN_SIDE || height < MIN_SIDE) {
      return null;
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
  }

  // A message page sends plain pixels; the background accepts nothing else.
  function validPixels(image) {
    if (!image || typeof image !== "object") return false;
    const { width, height, data } = image;
    return Number.isInteger(width) && Number.isInteger(height) && width >= MIN_SIDE &&
      height >= MIN_SIDE && width <= MAX_SIDE && height <= MAX_SIDE &&
      data instanceof Uint8ClampedArray && data.length === width * height * 4;
  }

  // Decoder results reduced to what the page needs: distinct texts, bounded in number
  // and length.
  function cleanResults(results) {
    if (!Array.isArray(results)) return [];
    const texts = [];
    for (const result of results) {
      if (!result?.isValid || typeof result.text !== "string" || !result.text) continue;
      const text = result.text.slice(0, MAX_TEXT);
      if (!texts.includes(text)) texts.push(text);
      if (texts.length >= MAX_CODES) break;
    }
    return texts;
  }

  const api = Object.freeze({ MAX_IMAGES, MAX_SIDE, MIN_SIDE, MAX_CODES, classify, readSize,
    validPixels, cleanResults });
  root.LinkGuardQr = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
