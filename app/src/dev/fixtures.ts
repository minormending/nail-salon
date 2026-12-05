/**
 * Every screen and state the QA checker can show. A fixture is a store state, a route and the
 * starting UI state of the screen (see qaUi). Built on demand, so dates are relative to "now".
 */
import { SECTION_IDS, STYLES, defaultSections, type Sections } from '../lib/hennaSections';
import {
  DIGITS,
  emptyHennaDesign,
  emptyNailDesign,
  type Digit,
  type HennaDesign,
  type Item,
  type NailDesign,
  type NailLook,
  type State,
  type Stroke,
  type ToneId,
} from '../state/store';

export type Fixture = {
  name: string;
  group: string;
  label: string;
  /** expo-router route name (the file path under app/) and its params. */
  route: string;
  params?: Record<string, string>;
  ui?: Record<string, unknown>;
  /** The grown-up question counts as answered (the Parents screen needs it). */
  gate?: boolean;
  state: (tone: ToneId, now: number) => Partial<State>;
};

const H = 3_600_000;

// ---- sample designs ----
const look = (color: string, more: Partial<NailLook> = {}): NailLook => ({
  color,
  pattern: 'plain',
  stickers: [],
  styled: true,
  ...more,
});
const sticker = (kind: string, x: number, y: number) => ({ kind, x, y, frame: 'nail' as const });

/** Every nail different: specials, patterns, stickers. */
function paintedNails(): NailDesign {
  const d = emptyNailDesign('oval', '#D81E5B');
  d.nails = {
    thumb: look('rainbow'),
    index: look('glitter-gold'),
    middle: look('#16A0BD', { pattern: 'dots' }),
    ring: look('#F5A623', { stickers: [sticker('butterfly', 0, -0.8), sticker('bow', 0.1, -1.7)] }),
    pinky: look('#D81E5B', { styled: false }),
  };
  d.left = {
    thumb: look('#7B1FA2'),
    index: look('glitter-pink'),
    middle: look('#D81E5B', { styled: false }),
    ring: look('#64B5F6', { pattern: 'french' }),
    pinky: look('#D81E5B', { pattern: 'stripes', stickers: [sticker('heart', 0, -0.9)] }),
  };
  return d;
}

/** A different shape on every nail, long ones included. */
function everyShape(): NailDesign {
  const d = emptyNailDesign('oval', '#C2185B');
  const shapes = ['almond', 'oval', 'round', 'square', 'ballerina'];
  DIGITS.forEach((digit, i) => {
    d.nails[digit] = look('#C2185B', { shape: shapes[i] });
    d.left![digit] = look('#0E8A6E', { shape: i === 0 ? 'natural' : shapes[i] });
  });
  return d;
}

/** Stickers pushed to the edges and stacked, to check they stay inside the nail. */
function stickerCrowd(): NailDesign {
  const d = emptyNailDesign('almond', '#FFF3DC');
  const kinds = ['gem', 'star', 'heart', 'flower', 'moon', 'pearl', 'crown', 'cat'];
  for (const digit of DIGITS) {
    d.nails[digit] = look('#FFF3DC', {
      stickers: kinds.map((k, i) => sticker(k, (i % 2 ? 1 : -1) * 0.9, -0.3 - i * 0.35)),
    });
    d.left![digit] = look('#40163C', { stickers: [sticker('snowflake', 0, -1), sticker('sparkle', 0.8, -2.6)] });
  }
  return d;
}

/** A design saved before there were two hands: right hand only, old magenta. */
function oldSave(): NailDesign {
  const d = emptyNailDesign('almond', '#D81E5B');
  delete d.left;
  d.nails.index = look('#F5A623', { stickers: [{ kind: 'star', x: 180, y: 120 }] });
  return d;
}

const sections = (pick: (s: (typeof SECTION_IDS)[number]) => { style: string; inked: boolean }): Sections =>
  Object.fromEntries(SECTION_IDS.map((s) => [s, pick(s)])) as Sections;
const styleIds = (s: (typeof SECTION_IDS)[number]) => STYLES[s === 'gol' ? 'gol' : s === 'cuff' ? 'cuff' : 'finger'].map((x) => x.id);

const stencil = (secs: Sections): HennaDesign => ({ source: 'stencil', sections: secs, strokes: [], stamps: [], mirror: false });
const MIXED = sections((s) => ({
  style: { gol: 'lotus', thumb: 'chevrons', index: 'chevrons', middle: 'tips', ring: 'drops', pinky: 'chevrons', cuff: 'scallops' }[s],
  inked: true,
}));
const HALF = sections((s) => ({ style: styleIds(s)[0], inked: s === 'gol' }));
/** All sections in their i-th style, inked. */
const styleSet = (i: number) => sections((s) => ({ style: styleIds(s)[i], inked: true }));

/** A Studio drawing: a vine up each finger, leaves, a mandala stamp and a wrist band; mirrored. */
function studioDrawing(): HennaDesign {
  const strokes: Stroke[] = [];
  const line = (pts: [number, number][], w: number): number[] => pts.flatMap(([x, y]) => [x, y, w]);
  const fingers: [number, number, number][] = [
    [619, 560, 170],
    [488, 530, 90],
    [356, 560, 160],
    [227, 590, 290],
  ];
  for (const hand of ['left', 'right'] as const) {
    for (const [x, y0, y1] of fingers) {
      const pts: [number, number][] = [];
      for (let y = y0; y >= y1; y -= 20) pts.push([x + Math.sin(y / 40) * 6, y]);
      strokes.push({ layer: 0, nib: 2, points: line(pts, 9), hand });
      for (let y = y0 - 40; y > y1 + 20; y -= 70) {
        strokes.push({ layer: 0, nib: 1, points: line([[x, y], [x - 22, y - 26]], 6), hand });
        strokes.push({ layer: 0, nib: 1, points: line([[x, y - 30], [x + 22, y - 56]], 6), hand });
      }
    }
    strokes.push({ layer: 1, nib: 3, points: line([[300, 1240], [430, 1236], [560, 1240]], 14), hand });
  }
  return {
    source: 'studio',
    parts: [],
    strokes,
    stamps: [
      { layer: 0, motif: 'mandala', x: 445, y: 840, scale: 4.8, rotate: 0, hand: 'left' },
      { layer: 0, motif: 'mandala', x: 445, y: 840, scale: 4.8, rotate: 0, hand: 'right' },
      { layer: 1, motif: 'paisley', x: 800, y: 700, scale: 3.2, rotate: 20, hand: 'left' },
    ],
    mirror: true,
  };
}

// ---- saved things (My hands, Watch it darken, Save a picture) ----
const IDS = { stencil: 'qa-stencil', studio: 'qa-studio', nails: 'qa-nails', fresh: 'qa-fresh', old: 'qa-old' };
function items(tone: ToneId, now: number, stencilAge = 37 * H, studioAge = 13 * H): Item[] {
  return [
    { id: IDS.fresh, kind: 'henna', name: 'Bloom & vines', createdAt: now - 10 * 60_000, tone, henna: stencil(styleSet(0)), startedAt: now - 10 * 60_000 },
    { id: IDS.stencil, kind: 'henna', name: 'Lotus & mixed fingers', createdAt: now - stencilAge, tone, henna: stencil(MIXED), startedAt: now - stencilAge },
    { id: IDS.studio, kind: 'henna', name: 'Studio henna', createdAt: now - studioAge, tone, henna: studioDrawing(), startedAt: now - studioAge },
    { id: IDS.nails, kind: 'nails', name: 'Rainbow & glitter', createdAt: now - 26 * H, tone, nails: paintedNails() },
    { id: IDS.old, kind: 'nails', name: 'Blush ovals', createdAt: now - 9 * 24 * H, tone, nails: oldSave() },
  ];
}

const base = (tone: ToneId, now: number): Partial<State> => ({
  tone,
  items: [],
  draftNails: emptyNailDesign(),
  draftStencil: emptyHennaDesign('stencil'),
  draftStudio: emptyHennaDesign('studio'),
  settings: { remind: true, speed: 'real' },
  earlyFamily: true,
  firstLaunchAt: now - 30 * 24 * H,
});

const NAIL_NAMES: Record<Digit, string> = { thumb: 'thumb', index: 'pointer', middle: 'middle', ring: 'ring', pinky: 'little' };

export function makeFixtures(): Fixture[] {
  const list: Fixture[] = [];
  const add = (f: Omit<Fixture, 'state'> & { state?: Fixture['state'] }) =>
    list.push({ ...f, state: (tone, now) => ({ ...base(tone, now), ...(f.state?.(tone, now) ?? {}) }) });

  // Home
  add({ name: 'home', group: 'Home', label: 'Home', route: 'index' });
  add({ name: 'home-saved', group: 'Home', label: 'Home · with saved hands', route: 'index', state: (t, n) => ({ items: items(t, n) }) });

  // Salon · nails
  const nailsState = (d: () => NailDesign) => () => ({ draftNails: d() });
  add({ name: 'nails-bare', group: 'Salon · nails', label: 'Bare hands', route: 'salon/nails' });
  add({ name: 'nails-painted', group: 'Salon · nails', label: 'Painted, whole hands', route: 'salon/nails', state: nailsState(paintedNails) });
  add({ name: 'nails-shapes', group: 'Salon · nails', label: 'A shape on every nail', route: 'salon/nails', state: nailsState(everyShape) });
  add({ name: 'nails-crowd', group: 'Salon · nails', label: 'Crowded stickers', route: 'salon/nails', state: nailsState(stickerCrowd) });
  add({ name: 'nails-old-save', group: 'Salon · nails', label: 'Old one-hand save', route: 'salon/nails', state: nailsState(oldSave) });
  for (const hand of ['left', 'right'] as const) {
    for (const digit of DIGITS) {
      add({
        name: `nails-zoom-${hand}-${digit}`,
        group: 'Salon · nails',
        label: `Zoom · ${hand} ${NAIL_NAMES[digit]}`,
        route: 'salon/nails',
        params: { zoom: `${hand}:${digit}` },
        state: nailsState(paintedNails),
      });
    }
  }
  for (const mode of ['shape', 'pattern', 'stickers'] as const) {
    add({
      name: `nails-panel-${mode}`,
      group: 'Salon · nails',
      label: `Zoomed panel · ${mode}`,
      route: 'salon/nails',
      params: { zoom: 'right:index' },
      ui: { 'nails.mode': mode },
      state: nailsState(paintedNails),
    });
  }
  add({
    name: 'nails-sticker-picked',
    group: 'Salon · nails',
    label: 'Sticker picked',
    route: 'salon/nails',
    params: { zoom: 'right:middle' },
    ui: { 'nails.mode': 'stickers', 'nails.pick': 'butterfly' },
    state: nailsState(paintedNails),
  });
  add({ name: 'nails-zoom-crowd', group: 'Salon · nails', label: 'Zoom · crowded stickers', route: 'salon/nails', params: { zoom: 'right:index' }, state: nailsState(stickerCrowd) });

  // Salon · henna
  const hennaState = (secs: () => Sections, nails = false) => () => ({
    draftStencil: stencil(secs()),
    ...(nails ? { draftNails: paintedNails() } : {}),
  });
  add({ name: 'henna-fresh', group: 'Salon · henna', label: 'Fresh stencil', route: 'salon/henna', state: hennaState(defaultSections) });
  for (const sel of ['gol', 'fingers', 'thumb', 'ring', 'cuff'] as const) {
    add({
      name: `henna-sel-${sel}`,
      group: 'Salon · henna',
      label: `Chosen · ${sel === 'gol' ? 'back of hand' : sel === 'cuff' ? 'wrist' : sel}`,
      route: 'salon/henna',
      ui: { 'henna.sel': sel },
      state: hennaState(() => HALF),
    });
  }
  add({ name: 'henna-half', group: 'Salon · henna', label: 'Back of hand inked', route: 'salon/henna', state: hennaState(() => HALF) });
  add({ name: 'henna-mixed', group: 'Salon · henna', label: 'All inked, mixed, painted nails', route: 'salon/henna', state: hennaState(() => MIXED, true) });
  for (let i = 0; i < 5; i++) {
    const names = SECTION_IDS.filter((s) => s === 'gol' || s === 'index' || s === 'cuff').map((s) => styleIds(s)[i]);
    add({ name: `henna-style-${i + 1}`, group: 'Salon · henna', label: `Style set ${i + 1} · ${names.join(', ')}`, route: 'salon/henna', state: hennaState(() => styleSet(i)) });
  }

  // Studio
  const studio = () => ({ draftStudio: studioDrawing() });
  add({ name: 'studio-empty', group: 'Studio', label: 'Empty', route: 'studio/index' });
  add({ name: 'studio-drawing', group: 'Studio', label: 'Drawing on both hands', route: 'studio/index', state: studio });
  add({ name: 'studio-right', group: 'Studio', label: 'Right hand chosen', route: 'studio/index', ui: { 'studio.focus': 'right' }, state: studio });
  add({ name: 'studio-layer2', group: 'Studio', label: 'Layer 2', route: 'studio/index', ui: { 'studio.layer': 1 }, state: studio });
  for (const tool of ['stamp', 'jaali', 'wipe'] as const) {
    add({ name: `studio-tool-${tool}`, group: 'Studio', label: `Tool · ${tool}`, route: 'studio/index', ui: { 'studio.tool': tool }, state: studio });
  }
  add({ name: 'studio-nib-fine', group: 'Studio', label: 'Fine nib', route: 'studio/index', ui: { 'studio.nib': 1 }, state: studio });
  add({ name: 'studio-mirror-off', group: 'Studio', label: 'Mirror off', route: 'studio/index', ui: { 'studio.mirror': false }, state: studio });
  add({ name: 'motifs', group: 'Studio', label: 'Motif library', route: 'studio/motifs' });

  // Watch it darken
  const stain = (age: number, id = IDS.stencil, speed: 'real' | 'quick' = 'real') => (t: ToneId, n: number) => ({
    items: items(t, n, id === IDS.stencil ? age : 37 * H, id === IDS.studio ? age : 13 * H),
    settings: { remind: true, speed },
  });
  add({ name: 'stain-paste', group: 'Watch it darken', label: 'Paste · just started', route: 'stain/[id]', params: { id: IDS.stencil }, state: stain(5 * 60_000) });
  add({ name: 'stain-orange', group: 'Watch it darken', label: 'Orange · 1 hour', route: 'stain/[id]', params: { id: IDS.stencil }, state: stain(H) });
  add({ name: 'stain-red', group: 'Watch it darken', label: 'Red · 13 hours', route: 'stain/[id]', params: { id: IDS.stencil }, state: stain(13 * H) });
  add({ name: 'stain-deepest', group: 'Watch it darken', label: 'Deepest · day 2', route: 'stain/[id]', params: { id: IDS.stencil }, state: stain(37 * H) });
  add({ name: 'stain-faded', group: 'Watch it darken', label: 'Two weeks on', route: 'stain/[id]', params: { id: IDS.stencil }, state: stain(15 * 24 * H) });
  add({ name: 'stain-studio', group: 'Watch it darken', label: 'Studio drawing · red', route: 'stain/[id]', params: { id: IDS.studio }, state: stain(13 * H, IDS.studio) });
  add({ name: 'stain-quick', group: 'Watch it darken', label: 'Quick mode · 1 hour', route: 'stain/[id]', params: { id: IDS.stencil }, state: stain(H, IDS.stencil, 'quick') });
  for (const stage of ['paste', 'orange', 'red', 'brown'] as const) {
    add({
      name: `stain-preview-${stage}`,
      group: 'Watch it darken',
      label: `Preview · ${stage === 'brown' ? 'deepest' : stage}`,
      route: 'stain/[id]',
      params: { id: IDS.stencil },
      ui: { 'stain.preview': stage },
      state: stain(5 * 60_000),
    });
  }

  // My hands and pictures
  add({ name: 'gallery-empty', group: 'My hands', label: 'Empty', route: 'gallery' });
  add({ name: 'gallery-full', group: 'My hands', label: 'Five saved', route: 'gallery', state: (t, n) => ({ items: items(t, n) }) });
  add({ name: 'gallery-henna', group: 'My hands', label: 'Filter · henna', route: 'gallery', ui: { 'gallery.filter': 'henna' }, state: (t, n) => ({ items: items(t, n) }) });
  add({ name: 'gallery-nails', group: 'My hands', label: 'Filter · nails', route: 'gallery', ui: { 'gallery.filter': 'nails' }, state: (t, n) => ({ items: items(t, n) }) });
  add({ name: 'share-nails', group: 'My hands', label: 'Save a picture · nails', route: 'share/[id]', params: { id: IDS.nails }, state: (t, n) => ({ items: items(t, n) }) });
  add({ name: 'share-henna', group: 'My hands', label: 'Save a picture · henna', route: 'share/[id]', params: { id: IDS.stencil }, state: (t, n) => ({ items: items(t, n) }) });
  add({ name: 'share-studio', group: 'My hands', label: 'Save a picture · Studio', route: 'share/[id]', params: { id: IDS.studio }, state: (t, n) => ({ items: items(t, n) }) });

  // Grown-ups
  add({ name: 'gate-parents', group: 'Grown-ups', label: 'Ask a grown-up · settings', route: 'gate', params: { next: '/parents' } });
  add({ name: 'gate-share', group: 'Grown-ups', label: 'Ask a grown-up · send', route: 'gate', params: { next: 'share', id: IDS.nails }, state: (t, n) => ({ items: items(t, n) }) });
  add({ name: 'parents', group: 'Grown-ups', label: 'For grown-ups', route: 'parents', gate: true });
  add({ name: 'parents-quick', group: 'Grown-ups', label: 'For grown-ups · quick, no reminder', route: 'parents', gate: true, state: () => ({ settings: { remind: false, speed: 'quick' } }) });
  add({ name: 'unlock', group: 'Grown-ups', label: 'Unlock (not reachable in v1)', route: 'unlock' });

  return list;
}
