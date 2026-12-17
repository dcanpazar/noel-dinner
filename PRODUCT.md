# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A small group of friends invited to a private Christmas dinner. They open the link on their phones from a group chat, usually in a spare moment, and need to grasp the essentials fast. Later they come back to check details or play.

## Product Purpose

Noel Dinner 2026 is a one-off invitation site for a Christmas dinner and Secret Santa exchange hosted by Can & Vatsal. Success means four things:

- Every guest knows when and where: Friday 25 December 2026, from 9 PM (Europe/Berlin), at Josef-Wirth-Weg 21.
- Guests make a Christmas-themed dish for the Food Challenge.
- Nobody forgets their Secret Santa present or drinks.
- Friends enjoy it enough to play the game and share it.

## Positioning

A personal, playful invitation for one specific evening with one specific group of friends, not a generic event page or template. Opening it should feel like opening a magical Christmas invitation.

## Operating Context

- Shared as a link in a group chat and opened mostly on mobile.
- Hosted publicly on GitHub Pages (dcanpazar.github.io/noel-dinner), so anyone with the link can read it.
- Guests arrive anytime from 9 PM. Batu is working that evening and joins later.

## Capabilities and Constraints

- Static HTML, CSS and JavaScript. No backend, paid services, sign-ups or RSVP forms.
- English only.
- Required features:
  - Live countdown
  - Add to calendar (Google link and .ics download)
  - Share invitation
  - Snowfall toggle
  - Mystery present that never reveals the prize
  - Cracker-pull dish-idea generator
  - Santa's Present Rush: a 30-second catch-the-presents game with a best score stored in the browser
- Requested by the user: the opening should require guests to shake their phone to open the invitation (with a fallback for devices without motion sensors or permission).
- Food Challenge rules: taking part is not optional, because the dishes are the dinner. Bring one homemade or prepared Christmas-themed dish (sweet, savoury or in between). Judging covers creativity, visual presentation and taste. Creativity and presentation matter most, and taste earns bonus points. The highest score wins a mystery Christmas present.
- Drinks: Glühwein and some other drinks at the hosts' place. Guests bring their favourite drinks. The copy must include "More drinks, more fun!"
- The footer line must read "Merry Christmas, you filthy animals!"
- Respect reduced-motion preferences, and keep the site accessible and fast on phones.
- Asset paths must stay relative so the site works on GitHub Pages.
- Privacy: the street address is shown at the hosts' request without the room number. Show no other private personal information.

## Brand Commitments

- Site name: "Noel Dinner 2026". Hero headline: "You're invited to our Christmas dinner 2026", with "Christmas" as the big centrepiece. Hero subtitle: "Good food. Great company. A little friendly competition."
- Hero order on phones: headline, then date and countdown, then a large real tree that continues below the first screen.
- The visual approach must keep mixing real photographs (cut-outs) with generated 3D elements.
- The tone is warm, festive and slightly cheeky.

## Evidence on Hand

- Real photo cut-outs from Pixabay (Pixabay Content License, no attribution required) in `assets/photos/`:
  - tree-red-star
  - tree-gold
  - gingerbread-house
  - santa
  - gift-sack
  - bauble

  Each comes as a 1280px PNG original plus a WebP. The largest version available without an account was 1280px, and the user considers the current resolution too low.
- There are no real photos of the hosts, their home or past dinners. Don't invent any.
- There is no guest list or RSVP data.

## Product Principles

1. The essentials come first: date, time, place and what to bring must be impossible to miss on a phone.
2. Delight should earn its place. Playful moments (shake to open, the game, the cracker, the present) make the evening feel special, without hiding the information.
3. Each piece of content appears once. Don't repeat information across sections.
4. It should feel personal and made for these friends, never like a template.

## Accessibility & Inclusion

Honour `prefers-reduced-motion`. Every interaction needs a non-motion, keyboard-accessible alternative, including the shake-to-open intro.
