# Paisley QA checker

A private Claude artifact: every screen and state of the app, live in a phone frame, with shared comments.
Live page: https://claude.ai/artifact/5osxivH271tQXcPyckfwMh (slug `26f02c79-8f5b-4a5a-a29e-cda5c99e5ac8`).

The phone is the real app (a web export), so you can tap, paint and draw. Pick a state on the left, a phone size
(Small 16:9, Pixel 7, Tablet) and a skin tone above the phone, and leave a tagged comment on the right
(Layout, Copy, Art, Feel, Bug, Idea). "All open" lists every open comment and jumps to it.

## Rebuild

```
node qa/build.mjs            # export, rewrite, serve-check
node qa/build.mjs --serve    # same, then keep serving qa/out under /_f/123/ (QA_PORT=8766 to pin the port)
```

It runs `EXPO_PUBLIC_QA=1 expo export --platform web` into `qa/out/game`, rewrites root-absolute URLs to relative ones,
adds a boot script to `game/index.html` (pins a `<base>` to the served folder, keeps the page's query for the app,
clears the app's saved state, then sets the path to `/` so expo-router starts at Home), copies `shell.html` to
`qa/out/index.html`, writes `qa/out/files.json`, and fetches every reference under a sub-path, failing on any 404.
`qa/out/` is gitignored.

Republish: `publish_files` with slug, base_version, `index.html` and every `game/...` entry of `qa/out/files.json`
(mode `replace` drops the old bundle). The page declares
`{db: {rules: [{path: 'comments', read: 'view', write: 'interact'}]}, user: {scopes: ['profile']}}`.

## How the app side works

- Languages: add `?lang=es` (or `pt-BR`, `hi-IN`) to the game page's URL to show the app in that language.
- `app/src/dev/qa.ts`: `qaBuild()` is true only in an `EXPO_PUBLIC_QA=1` build; store and OTA builds compile the QA code
  away. `qaUi(key)` gives a screen its starting UI state (tool, mode, chosen hand, stage preview, filter).
- `app/src/dev/fixtures.ts`: the catalogue of states (store state, route, params, UI state). Add a state here.
- `app/src/dev/QaBridge.tsx`: mounted by `_layout.tsx` in QA builds; exposes `window.__paisley.list()` and
  `select(name, tone)`, which sets the store, then opens the route through the URL (via another screen first,
  so the same screen remounts fresh).
- Web routes are one bundle (`extra.router.asyncRoutes.web: false` in app.json): lazy route chunks build
  root-absolute URLs at run time, which break under the artifact's sub-path.

## Comments

Collection `comments`, one doc per comment; read with the artifacts `db_list` tool on the slug above.

| field | meaning |
| --- | --- |
| `fixture` | state name, e.g. `nails-zoom-right-ring` (see fixtures.ts) |
| `screen`, `variant`, `route` | the state's group, label and expo-router route |
| `tone` | `t0`…`t7` |
| `device` | `small`, `pixel7`, `tablet` |
| `tag` | Layout, Copy, Art, Feel, Bug, Idea |
| `text`, `status` | the comment; `open` or `fixed` |
| `author`, `createdAt`, `updatedAt` | user id and ISO times |
