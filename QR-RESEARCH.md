# QR codes in images

Reviewed 2026-12-06. QR phishing ("quishing") moves the link out of the message text
into an image. Mail filters and link checkers that look at `href` attributes see
nothing, and the victim scans the code with a phone, where neither Thunderbird nor
Link Guard can warn. This note records how Link Guard reads such codes, the decoder
comparison behind the choice of library, and what Thunderbird lets an add-on see.

## Goal

A QR code that leads to a website should be handled like a link: listed under its host,
checked with the same warnings, approved or blocked with the same rules. Because the
dangerous step happens on another device, listing alone is not enough. The image must
be held back until the destination is approved, so that the code cannot be scanned
first and judged later.

## Decoder

Two decoders that run without network access inside a WebExtension were compared on
the same RGBA pixels of a synthetic corpus of 19 images (18 codes, plus two images
without a code). Times are single runs in Node.js 26 on an Apple M2 Pro and
indicate orders of magnitude only.

| Case | Size | jsQR 1.4 | ms | zxing-wasm 3.1.8 | ms |
| --- | --- | --- | ---: | --- | ---: |
| clean | 300×300 | 1/1 | 18 | 1/1 | 12 |
| small | 80×80 | 1/1 | 2 | 1/1 | 1 |
| tiny | 50×50 | **0/1** | 4 | 1/1 | 1 |
| large | 1200×1200 | 1/1 | 70 | 1/1 | 8 |
| rotated 15° | 368×368 | 1/1 | 9 | 1/1 | 1 |
| rotated 45° | 426×426 | 1/1 | 12 | 1/1 | 1 |
| inverted | 300×300 | 1/1 | 7 | 1/1 | 1 |
| low contrast | 300×300 | 1/1 | 4 | 1/1 | 1 |
| coloured | 300×300 | 1/1 | 4 | 1/1 | 1 |
| banner with code | 1200×400 | 1/1 | 344 | 1/1 | 5 |
| two codes | 700×340 | **0/2** | 17 | 2/2 | 2 |
| JPEG quality 30 | 200×200 | 1/1 | 2 | 1/1 | 1 |
| blurred | 300×300 | 1/1 | 4 | 1/1 | 1 |
| logo in the centre | 400×400 | 1/1 | 7 | 1/1 | 1 |
| EPC payment code | 300×300 | 1/1 | 4 | 1/1 | 1 |
| noise, no code | 800×600 | – | 647 | – | 5 |
| huge | 4000×3000 | **0/1** | 26 743 | 1/1 | 150 |
| dark, no quiet zone | 360×360 | 0/1 | 10 | 0/1 | 1 |
| photo, no code | 1600×1000 | – | 1 897 | – | 16 |

zxing-wasm found 17 of 18 codes, jsQR 13 (14 when images are first scaled to 2048 px).
More important for a mail client, zxing-wasm needs milliseconds where jsQR needs seconds
on photos and large images without a code, the most common case in real mail. jsQR
also returns only one code per image, so a second code next to a harmless one would go
unseen. Neither produced a false positive. Link Guard bundles zxing-wasm; the
provenance and checksums are in [vendor/README.md](vendor/README.md#bundled-qr-code-reader).

The code without a quiet zone on a dark background is not readable by either decoder,
nor by most phone cameras.

## What Thunderbird lets an add-on see

Tested with Thunderbird 161 on macOS, with Link Guard and a test add-on in a separate
profile, on five synthetic messages.

| Image in the message | Readable | Result |
| --- | --- | --- |
| `<img src="cid:…">` (multipart/related) | yes | Thunderbird rewrites the source to a local `mailbox:` URL; replaced by the placeholder after 84 ms |
| Wide banner with a code, `cid:` | yes | replaced after 101 ms |
| Image attachment shown below the message | yes | replaced after 35 ms; a photo without a code stays untouched |
| `<img src="data:…">` | yes | replaced after 23 ms |
| `srcset` with a `cid:` candidate | – | Thunderbird does not resolve it; nothing is shown |
| Remote image, remote content blocked (default) | – | not loaded, nothing to read |
| Remote image, remote content allowed | no | a canvas drawn from it is tainted; reading it again would contact the sender |
| CSS `background-image` | no | Link Guard reads `<img>` elements only |

The message display script draws each loaded image to a canvas, which works for local
and `data:` sources, and sends a bounded RGBA buffer (at most 2048 × 2048) to the
background page, where the decoder runs. Up to 20 images per message are read, one at a
time. `captureVisibleTab` is not available for message tabs, and fetching a remote
image from the add-on would be a read receipt, so remote images are noted rather than
read.

## Decisions

- **Hide, then decide.** An image with an unapproved web code is replaced by a
  placeholder with a dashed red frame. Its original `src`, `srcset` and `<picture>`
  sources are restored once every web destination in it is approved.
- **Bare hosts count.** Phone cameras open `example.org/login` as a website, so a code
  without a scheme but with a host-shaped first part is treated as `https://`.
- **Payment codes are shown, not hidden.** A SEPA (EPC069-12) code does not open a
  website; the banking app shows the recipient before paying. Link Guard puts recipient,
  IBAN and amount next to the image so they can be compared with the invoice in the
  message. Control and bidirectional characters are removed from the recipient.
- **Other contents are ignored.** `mailto:`, `tel:`, Wi-Fi settings and text are not
  links in the sense of host approval.
- **No network, no permissions.** The WebAssembly file is loaded from the add-on
  (`locateFile`), never from the library's default CDN. The only manifest change is
  `'wasm-unsafe-eval'` in the extension CSP.

## Known limits

- The image is visible for about a tenth of a second while it is read. Hiding every
  image until it has been read would make every message flicker.
- Remote images, CSS backgrounds and codes inside attached documents (PDF, Office) are
  not read. The notice mentions unread remote images only while it is shown for other
  links.
- Codes that the decoder cannot read, for example without a quiet zone, are missed.
  A code split across several images, or drawn with HTML tables, is not recognised.
- Image attachments are read only when Thunderbird displays them below the message;
  an attachment that is not displayed is not read.
