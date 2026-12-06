# Using Link Guard

This page explains everything Link Guard shows in a message: the notice at the top,
the labels next to links, and the toolbar button.

## The notice

When a message contains web links that are not approved, or links with a warning,
Link Guard shows a notice at the very top of the message.

**Collapsed**, it is a single bar in the style of Thunderbird's own notification bars:

- **Links in this message are waiting for approval** (amber) – some links are inactive
  and waiting for your decision.
- **Suspicious links in this message** (red) – at least one link has a warning.
- **This message links to blocked sites** (red) – some links lead to hosts you blocked.

Below the title, a line counts what the notice found, for example *Warnings: 1 · Not
approved: 3 · Links: 7*.

**Click it to expand.** The expanded notice groups the destination hosts:

1. **Needs attention** – hosts with a warning whose links are still inactive,
2. **Links that cannot be approved** – links with an invalid address or protocol,
3. **Not yet approved** – hosts without a decision, and hosts you allowed for this message,
4. **Blocked** – hosts blocked by you or an imported list,
5. **Approved** – collapsed; click it to see the approved hosts of this message.

Each host has a card with

- the **host name**, with its registrable domain in bold, so `login.example.org.evil.net`
  reads as what it is,
- its **status** (see below),
- any **warnings**, each in red with a warning triangle, and amber hints such as
  *Names www.example.org, but click.example.info decides where the link really leads.*,
- the **actions** you can take, and a **⋯** button with more,
- **Show links**, which lists the host's links with their text and full address, each
  with **Show in message** to scroll to it.

Cards with a warning have a red edge. The notice disappears as soon as every web link in
the message is approved and none of them has a warning.

### Statuses

| Status | Meaning |
| --- | --- |
| **Not approved** | No decision yet, or the host needs an exact approval because of a warning. Its links are inactive. |
| **For this message** | You allowed the host temporarily. Its links work until you show another message. |
| **Permanently approved** | The exact host is in your approvals or in an enabled allowlist. |
| **Approved via whole domain** | The host belongs to a domain you approved with all subdomains. |
| **Blocked** | The host is blocked by your rules or by an enabled blocklist. Its links stay inactive, and the card offers only **Unblock** (see below). |

### Actions

| Action | What happens |
| --- | --- |
| **Allow permanently** | Asks *Which scope should be approved permanently?*: **Only `www.example.org`** approves exactly this host, **`example.org` and all subdomains** the whole registrable domain. The decision is remembered in [Settings](settings.md). Highlighted in blue when the host has no warning. |
| **Allow temporarily** | The host's links work in this message only. The approval ends when you show another message. |
| **Block** | Asks *Which scope should be blocked?* in the same way: only this host, or the whole registrable domain. Blocked links stay inactive in every message. |
| **⋯ → Allow `example.org` and all subdomains** | The same whole-domain approval in one step. |
| **⋯ → Block `example.org` and all subdomains** | The same whole-domain block in one step. |

The whole-domain choice appears only when the domain can be determined reliably from the
bundled Public Suffix List. Approving a whole domain is not offered for a host with a
warning, because such links need an approval of their exact host anyway: there, **Allow
permanently** approves the exact host at once. **Cancel** returns to the actions. For a
host you allowed for this message or approved, **⋯** offers to approve it permanently or
to block it.

A **blocked** host offers only **Unblock**. After you confirm *Unblock example.org? Links
to it will no longer be blocked in any message.*, the block is removed and the usual
actions return. A host blocked by an imported list shows **Open settings** instead, since
only the list can change that. See [Approvals and blocks](approvals-and-blocks.md#unblocking).

Some actions are deliberately limited:

- **Shared-content hosts** such as `docs.google.com` or `github.io` sites, where anyone
  can publish, can only be approved exactly; neither **Allow permanently** nor **⋯**
  offers a whole-domain approval for them. See [Approvals and blocks](approvals-and-blocks.md#shared-content-hosts).
- **Public URL shorteners** such as `bit.ly` hide their destination. They can only be
  allowed for the current message, after a second, red confirmation: *This short link
  hides its destination. Allow it for this message?*
- **Links with script or HTML code** in their address can only be allowed for the current
  message, even when their host is approved permanently.
- **Links to an IP address** can only be allowed for the current message.

### Links that cannot be approved

Some links are never opened, whatever you decide. They are listed under **Links that
cannot be approved** with the reason and the number of such links:

- **Link target is invalid or too long** – the address cannot be parsed or is longer
  than 8,192 characters.
- **Link uses an unsupported protocol** – for example `javascript:`, `data:` or `file:`.

### Messages with many links

Link Guard checks the first 500 links of a message. If a message has more, the notice
says *More than 500 links: Additional links remain blocked and are not listed here.*
Those additional links stay inactive.

### Error messages

- *Approvals could not be loaded. Web links remain blocked.* – Link Guard could not
  read your settings. Links stay inactive until it can.
- *Decision could not be saved. The link remains blocked.* – A permanent decision was
  refused, usually because an enabled blocklist or one of your whole-domain blocks
  covers the host. See [Troubleshooting](troubleshooting.md).

## Labels next to links

Link Guard places small labels directly after links in the message text.

- **Red warning labels** appear after links with a warning, for example
  **⚠ Text ≠ destination**, **⚠ Similar to example.org**, **⚠ Short link** or
  **⚠ IP address**. They stay visible even after you approve the host.
- **Grey destination labels** such as **↗ shop.example.org** appear after links whose
  text does not show their destination, for example a button labelled *Order now*. If
  such a label disturbs a message's layout, you can switch it off with **Show link
  destinations** in [Settings](settings.md#show-link-destinations). Warning labels and the
  notice are not affected by that setting.

A message cannot hide, shrink, fade or rewrite these labels with its own styles.
Links in image maps, SVG graphics and mathematical formulas get no label; they are
listed in the notice like every other link.

## QR codes in images

A QR code in an email is a link you cannot hover over: your phone opens it, outside
Thunderbird and outside Link Guard. Link Guard therefore reads QR codes in the message's
images and treats each web address in them like a link.

- A code that leads to a website appears in the notice under its host, as
  *(QR code in an image)*, with the note *Read from a QR code in an image*. It gets the
  same warnings as a link and follows the same approvals and blocks.
- Until every web destination in the code is approved, the image is replaced by a
  placeholder that reads *QR code hidden by Link Guard*, with the red label
  **⚠ QR code hidden, leads to *host*** below it. Approving the host, for this message
  or permanently, brings the image back.
- A code for an approved host stays visible with a grey label **QR code ↗ *host***, unless
  **Show link destinations** is switched off.
- A SEPA payment code (GiroCode) is not hidden. Its label shows the recipient, IBAN and
  amount, for example **QR payment to Example GmbH, DE02 1203 0000 0000 2020 51 · EUR 12.34**,
  so you can compare them with the invoice before your banking app does the rest.
- Other contents, such as plain text, phone numbers or Wi-Fi settings, are ignored.

Link Guard reads images that the message carries itself: embedded images, image
attachments that Thunderbird shows below the message, and images written into the
message as `data:` addresses. It reads up to 20 images per message and up to 4 codes per
image. An image stays visible for about a tenth of a second while it is read.

Images that Thunderbird loads from the internet are **not** read: fetching them again
would tell the sender that you opened the message. When such an image is shown and the
notice is open for other links, it adds *Images loaded from the internet were not checked
for QR codes.* Thunderbird
blocks remote content by default, so this only happens for senders you allowed it for.

You can switch QR reading off with *QR codes in images* in
[Settings](settings.md#built-in-warnings).

## Clicking a link

- An **approved** link opens as usual, in your default browser.
- An **inactive** link does nothing. Instead, the notice expands and scrolls into view
  so you can decide.
- Middle-clicks and other mouse buttons are handled the same way.

## The toolbar button

Link Guard adds a **Link Guard** button to the message header toolbar.

- Its **badge** shows the number of inactive links (up to 99), or **!** when a link has
  a warning or the message has more than 500 links.
- The badge is **red** when a link is blocked or has a warning, and **orange** when links
  are only waiting for a decision.
- Its **tooltip** summarises the message, for example *Link Guard: 3 blocked links* or
  *Link Guard: no blocked web links*.
- **Clicking it opens Settings.**

The button is drawn by Thunderbird, outside the message, so a message cannot cover or
change it. It is a useful second signal if a message looks unusual.

A second button in the main toolbar, **Link Guard – open settings**, also opens
Settings.

## Which links are covered

Link Guard handles every element that Thunderbird itself opens as a web link:

- ordinary links (`<a href>`), including those in plain-text messages,
- image maps (`<area>`),
- links in SVG graphics, including the legacy `xlink:href` form,
- links in mathematical formulas (MathML elements with an `href`),
- links inside shadow trees, open or closed.

HTML `<link>` elements, which a message could style into a clickable box, are hidden.
Web addresses in QR codes are covered as described in
[QR codes in images](#qr-codes-in-images).

Each destination is taken as Thunderbird resolves it. A `<base href>` in the message is
honoured, so a link written as `#top` or with an empty target is treated as a web link
when the base points to the web.

Not subject to approval, and therefore left alone:

- `mailto:` and `tel:` links,
- `cid:` references to parts of the message,
- jumps to anchors within the message itself.

## Turning Link Guard off

Switch off **Enable Link Guard** in [Settings](settings.md) to make all links directly
clickable again. The notice and labels disappear and the toolbar tooltip reads *Link
Guard is disabled*. Your approvals, blocks and lists are kept.
