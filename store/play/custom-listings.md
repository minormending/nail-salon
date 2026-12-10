# Paisley: custom store listings for Google Play (drafts)

The Play Developer API can't create custom store listings, so these are made by hand in Play Console.
Each draft below has its targeting, the text (checked against Play's limits: title 30, short description 80,
full description 4000), and which screenshots to use. Screenshot numbers are the files in `out/phone/`:

| # | Screen |
| --- | --- |
| 1 | Salon, whole hands painted |
| 2 | Salon, zoomed on a nail with the polish brush |
| 3 | Salon, stickers |
| 4 | Salon, henna stencil on both hands |
| 5 | Watch it darken |
| 6 | Studio, henna cone and mirror |
| 7 | Home |
| 8 | My hands |

Facts kept in every draft: no ads, no subscription, no account, no tracking, no internet needed, made for children,
and the black-henna (PPD) note. Keep them if you edit.

## Status (2026-12-10)

All three are created in Play Console (duplicated from the default listing, so each carries the es-419, es-US,
es-ES, pt-BR and hi-IN translations; 50% rollout; AI label: "Don't label assets") and saved to Publishing overview:
21 changes, **not yet submitted**. Submitting would restart the review of 1.0.0 (3) and the localized main listing
that began 2026-12-10, so submit them from Publishing overview once that review clears.

## How to set one up in Play Console

1. Play Console → Paisley → **Grow users → Store presence → Custom store listings → Create custom store listing**.
2. Name it (the "Listing name" below is internal only).
3. Choose the audience: **Countries / regions**, or **Search keywords** where Console offers it for this app
   (each draft names a country fallback). Keyword-targeted listings may need a minimum search volume before Console
   shows them.
4. Paste the title (app name), short and full description, upload the screenshots in the order given, and the feature
   graphic. Keep the same app icon.
5. For the India/Gulf listing, also add a Hindi (hi-IN) translation: paste `listing.hi-IN.json`.
6. Save and publish. Custom listings go through review like the main listing.

Afterwards, compare each listing's store-listing conversion rate with the main listing in
**Store performance → Store analysis** after two to four weeks.

## 1. Mehndi & henna (search keywords)

- **Listing name:** Paisley · mehndi-search
- **Targeting:** Search keywords: mehndi, mehndi design, mehandi, mehendi, henna, henna design, henna art. Fallback if keyword targeting isn't offered for this app: country targeting India, Pakistan, Bangladesh, Nepal, Sri Lanka.
- **Why:** Every app ranking for mehndi / mehndi design in India is a passive photo gallery (Mehndi Design 2027, Mehndi Design (Offline)...). Searchers on those words are the people most likely to want to actually draw one. Low volume (popularity at the floor), but almost no real competition.
- **Screenshots, in order:** 4 (henna stencil, both hands), 5 (Watch it darken), 6 (Studio cone and mirror), 8 (My hands), 1 (nails), 7 (home)
- **Feature graphic:** Current feature graphic (out/feature-graphic.png). Better: a henna-only variant from src/feature.html with just the fg-henna.png card.
- **Lengths:** title 29/30, short 77/80, full 1692/4000

**Title**

```text
Paisley: Mehndi Design Studio
```

**Short description**

```text
Draw your own mehndi on both hands and watch the colour deepen over two days.
```

**Full description**

```text
Most mehndi apps are photo galleries. Paisley lets children draw the mehndi themselves, on two hands, then watch it darken like real henna.

Mehndi in the Salon
• Ink a henna design on both hands, one part at a time: the back of the hand, each finger and thumb, and the wrist
• Pick from five designs for each part, and a different design on every finger if you like
• Back of the hand: bloom, lotus, paisley (keri), sunburst or jaali
• Fingers: vines, rings, fingertip dips, chevrons or drops
• Wrist: arrows, scallops, dots, beads or a vine band

Mehndi in the Studio
• Draw freehand with a henna cone in fine, medium or bold nibs
• Stamp motifs: mandalas, lotus, rosettes, paisleys, vines, borders and jaali
• Mirror drawing copies your design onto the other hand
• Two layers, and undo whenever you need it
The Studio is free while it's new.

Watch the colour change
A design changes over about two days, just like real mehndi: from paste, to bright orange, to red, and then to a deep reddish-brown. A grown-up can choose one optional reminder, or a quick two-hour mode.

Nails too
Paint all ten nails with 17 polishes, six shapes, patterns and 24 stickers. The painted nails show on the henna hands.

Seven skin tones, a colouring-book outline, and a just-for-fun green.

Easy for little hands
• No ads
• No subscription
• No account
• No internet needed
• No tracking
• Every button has a picture, so children who can't read yet can play

A note for grown-ups about henna
In Paisley, henna is only ever paste, orange, red or reddish-brown, never black. "Black henna" contains PPD, which is not safe on skin, especially for children.

Made for children and suitable for the whole family.
```

## 2. Henna first: India and the Gulf (country)

- **Listing name:** Paisley · india-gulf
- **Targeting:** Countries: India, Pakistan, Bangladesh, United Arab Emirates, Saudi Arabia, Qatar, Kuwait, Oman, Bahrain. Add the hi-IN translation (store/play/listing.hi-IN.json) to this listing so Hindi devices in India get Hindi.
- **Why:** India is the largest market for the nail-salon competitors we sampled (Appfigures estimates, Sep to Nov 2026: India 391k downloads, ahead of Brazil 347k and Mexico 282k), and mehndi is everyday culture there and in the Gulf (Eid, Diwali, Karva Chauth, weddings). Leading with henna instead of nails speaks to that. The black-henna (PPD) note matters most in these markets.
- **Screenshots, in order:** 4, 5, 6, 1, 3, 8, 7
- **Feature graphic:** Current feature graphic (it already shows henna and nails side by side).
- **Lengths:** title 26/30, short 75/80, full 1699/4000

**Title**

```text
Paisley: Mehndi & Nail Art
```

**Short description**

```text
Mehndi designs and nail art for kids. No ads, no subscription, no internet.
```

**Full description**

```text
Paisley is a calm, colourful mehndi studio and nail salon for children, ready for Eid, Diwali, weddings and any day at all. Two rooms to explore, nothing to sign up for.

The Salon
• Ink mehndi on both hands, one part at a time: the back of the hand, each finger and the wrist
• Five designs for each part: bloom, lotus, paisley, sunburst or jaali on the back of the hand; vines, rings, tips, chevrons or drops on the fingers; arrows, scallops, dots, beads or a vine band on the wrist
• Paint all ten nails with a polish brush: 17 colours including rainbow and gold and pink glitter, six shapes, dots, stripes and French tips
• 24 stickers placed with tweezers, exactly where you tap
• The painted nails show on the mehndi hands

The Studio
• Draw with a henna cone in fine, medium or bold nibs
• Stamp mandalas, lotus, paisleys, vines, borders and jaali
• Mirror drawing copies your design to the other hand
• Two layers and undo
The Studio is free while it's new.

Watch it darken
Like real mehndi, a design changes over about two days: paste, bright orange, red, then a deep reddish-brown. A grown-up can choose one optional reminder.

Seven skin tones, a colouring-book outline and a just-for-fun green. Save pictures to "My hands"; sending one first asks a grown-up a question.

Easy for little hands
• No ads
• No subscription
• No account
• No internet needed
• No tracking
• Every button has a picture, so children who can't read yet can play

A note for grown-ups about henna
In Paisley, henna is only ever paste, orange, red or reddish-brown, never black. "Black henna" contains PPD, which is not safe on skin, especially for children.

Made for children and suitable for the whole family.
```

## 3. Nail art (search keywords)

- **Listing name:** Paisley · nail-art-search
- **Targeting:** Search keywords: nail art, nail salon, nail games, nail polish, manicure, nail design. Fallback: country targeting United States, United Kingdom, Canada, Australia, Philippines.
- **Why:** Nail keywords carry the demand (US iOS: nail salon 49, nail games 48, nails 48, nail art 20; Play India: nail salon 10, nail art 6) but are crowded with paywalled games. The pitch here is the honest one: the whole Salon is free and open, with no ads and no subscription, where competitors paywall freestyle.
- **Screenshots, in order:** 1 (whole hands), 2 (polish brush close up), 3 (stickers), 7 (home), 4 (henna), 8 (My hands)
- **Feature graphic:** Current feature graphic, or a nails-only variant from src/feature.html with just the fg-nails.png card.
- **Lengths:** title 28/30, short 71/80, full 1458/4000

**Title**

```text
Paisley: Nail Salon for Kids
```

**Short description**

```text
Paint ten nails, add stickers and patterns. No ads and no subscription.
```

**Full description**

```text
A nail salon where children can make anything they like, and nothing in the Salon is locked. Paint, decorate and save as many hands as you want.

Nail art in the Salon
• Paint both hands, all ten nails
• Tap any nail to zoom in close; a polish brush paints the colour on
• 17 polishes, including rainbow, gold glitter and pink glitter
• Six nail shapes: almond, oval, round, square, ballerina and natural
• Patterns: dots, stripes and French tips
• 24 stickers placed with tweezers, exactly where you tap: gems, stars, hearts, butterflies, rainbows, crowns, cupcakes, strawberries, snowflakes, shells and more
• Give every nail its own colour, shape, pattern and stickers
• "Start again" always comes with an undo

And henna
Ink henna designs on both hands, or draw your own in the Studio with a henna cone, stamps and mirror drawing. Watch the design darken over about two days, like real henna.

Seven skin tones, a colouring-book outline and a just-for-fun green. Save pictures to "My hands"; sending one first asks a grown-up a question.

Easy for little hands
• No ads
• No subscription
• No account
• No internet needed
• No tracking
• Every button has a picture, so children who can't read yet can play

A note for grown-ups about henna
In Paisley, henna is only ever paste, orange, red or reddish-brown, never black. "Black henna" contains PPD, which is not safe on skin, especially for children.

Made for children and suitable for the whole family.
```
