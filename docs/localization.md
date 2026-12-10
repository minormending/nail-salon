# Localization

**Date:** 2026-12-09. Languages: English (source and fallback), Spanish, Portuguese (Brazil), Hindi.

## Why these three

Appfigures estimates for the four biggest nail competitors on Google Play and iOS (Hello Kitty Nail Salon, Acrylic
Nails!, Pazu's Girls Nail Salon and Nail Art Salon), downloads Sep–Nov 2026, by country:

| Market | Downloads (3 months) | Language |
| --- | ---: | --- |
| Spanish-speaking Latin America (MX 282k, CO 99k, AR 76k, PE, GT, EC, CL, DO) | ~620k | Spanish |
| India | 391k | Hindi (plus English) |
| Brazil | 347k | Portuguese |
| United States | 158k | English (es-US gets the Spanish listing) |
| Arabic-speaking (DZ 50k, SA 48k, EG 29k) | ~128k | Arabic |
| Germany | 31k | German |
| France | not in the top 25 | French |

Keywords on Google Play: `uñas` (MX) popularity 31, competitiveness 44; `juegos de uñas` (MX) 31; `unhas` (BR)
competitiveness 30; `manicure` (BR) 26; `nagelstudio` (DE) 24; `manicure` (FR) and `manicura` (ES) at the floor (5);
`mehndi` / `mehndi design` (IN) at the floor (5) with competitiveness 67–79, every result a photo gallery.
Competitor revenue is almost all US, so this choice is about reach, not money.

- **Spanish** and **Portuguese (Brazil)**: the largest audiences after India, with less competition than English.
- **Hindi**: India is the largest single market, and it is where henna is everyday culture. Search demand for
  `mehndi` is low, but no competitor lets you draw it.
- **Not now:** Arabic has a real henna culture and ~128k downloads, but needs right-to-left layout work (the hands,
  the Studio's mirror and every row would flip). German and French have little demand for the effort.

## How strings work in the app

- `app/src/i18n/en.ts` is the source table; `es.ts`, `pt.ts` and `hi.ts` are typed as `Dict`, so a missing key is a
  type error. Names of things (polish, shapes, stickers, henna styles, motifs, tones) are keyed by their stored id.
- `app/src/i18n/index.ts` picks the first device language Paisley speaks (else English) once at launch and exports
  `S` (the strings), `LANG`, `LOCALE` and date and time helpers. Use `S.section.key` for any new text.
- The device language comes from `expo-localization` (a native module, added after build 2). It is required lazily:
  in a binary without it the JS engine's `Intl` locale is used instead, so a JS update can't crash an older build.
- Hindi body text uses Baloo 2 (which has Devanagari; Nunito doesn't), set in `theme.ts`.
- `app.json` declares the languages to the OS (`supportedLocales`, for Android 13's per-app language setting) and
  turns RTL off (`supportsRTL: false`) until there is an RTL translation.
- Saved designs keep the name they were saved with (an English save stays English).
- The QA checker takes `?lang=es` (or `pt-BR`, `hi-IN`) on the page to show a language.

## Store

- Play listings: `store/play/listing.<locale>.json` for es-419 (also used for es-US), es-ES, pt-BR and hi-IN, sent by
  `store/play/publish.json`'s `translations`. Screenshots are the English ones for now.
- Custom store listings (made in Play Console): `store/play/custom-listings.md`.
