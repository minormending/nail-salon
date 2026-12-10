import hennaArt from '../art/henna.json';
import { S } from '../i18n';
import type { Section, SectionState } from '../state/store';

/*
 * The Salon stencil is made of sections (the back of the hand, each finger, the wrist), each with a
 * chosen style. The drawings live in henna.json: `sections`, `styles`, `designs`, `designBounds`
 * (where a drawing sits, x y w h) and `sectionHit` (the tap box of each section on the left hand).
 */

type Rect = [number, number, number, number];
export type StyleGroup = 'gol' | 'finger' | 'cuff';
export type StyleInfo = { id: string; name: string };

export const DIGIT_SECTIONS: Section[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];

export const SECTION_IDS = hennaArt.sections as Section[];
/** The styles of each group, named in the UI language. */
export const STYLES = Object.fromEntries(
  Object.entries(hennaArt.styles).map(([g, list]) => [
    g,
    (list as StyleInfo[]).map((x) => ({ id: x.id, name: S.henna.styles[x.id] ?? x.name })),
  ]),
) as Record<StyleGroup, StyleInfo[]>;
const DESIGNS = hennaArt.designs as Record<string, Record<string, string>>;
const BOUNDS = hennaArt.designBounds as unknown as Record<string, Record<string, Rect>>;
export const SECTION_HIT = hennaArt.sectionHit as unknown as Record<string, Rect>;

export const groupOf = (s: Section): StyleGroup => (s === 'gol' ? 'gol' : s === 'cuff' ? 'cuff' : 'finger');
export const defaultStyle = (s: Section): string => STYLES[groupOf(s)][0].id;
export const styleName = (s: Section, style: string): string =>
  STYLES[groupOf(s)].find((x) => x.id === style)?.name ?? STYLES[groupOf(s)][0].name;

const validStyle = (s: Section, style: string | undefined): string =>
  style && STYLES[groupOf(s)].some((x) => x.id === style) ? style : defaultStyle(s);

/** The SVG fragment (no paint) of a section in a style; an unknown style falls back to the default. */
export const fragmentOf = (s: Section, style: string): string =>
  DESIGNS[s]?.[validStyle(s, style)] ?? DESIGNS[s]?.[defaultStyle(s)] ?? '';
/** Where that drawing sits in the image: x, y, w, h. */
export const boundsOf = (s: Section, style: string): Rect =>
  BOUNDS[s]?.[validStyle(s, style)] ?? BOUNDS[s]?.[defaultStyle(s)] ?? [0, 0, 1, 1];

export type Sections = Record<Section, SectionState>;

/** Every section in its default style, none inked. */
export function defaultSections(): Sections {
  return Object.fromEntries(SECTION_IDS.map((s) => [s, { style: defaultStyle(s), inked: false }])) as Sections;
}

/** A design's sections, with any missing one filled in as default and un-inked. */
export function fullSections(sections: Partial<Record<Section, SectionState>> | undefined): Sections {
  const out = defaultSections();
  for (const s of SECTION_IDS) {
    const v = sections?.[s];
    if (v) out[s] = { style: validStyle(s, v.style), inked: !!v.inked };
  }
  return out;
}

/** The sections an old stencil's inked `parts` stand for (gol: bloom, vines: all five fingers, cuff: arrows). */
export function sectionsFromParts(inked: readonly string[] | undefined): Sections {
  const have = inked ?? [];
  const out = defaultSections();
  if (have.includes('gol')) out.gol.inked = true;
  if (have.includes('cuff')) out.cuff.inked = true;
  if (have.includes('vines')) for (const d of DIGIT_SECTIONS) out[d].inked = true;
  return out;
}

export const anyInked = (s: Partial<Record<Section, SectionState>> | undefined): boolean =>
  !!s && SECTION_IDS.some((id) => s[id]?.inked);

/**
 * The design's name: its back-of-hand style and finger style ("Lotus & chevrons"); fingers in
 * different styles read "Lotus & mixed fingers".
 */
export function hennaName(s: Partial<Record<Section, SectionState>> | undefined): string {
  const f = fullSections(s);
  const back = styleName('gol', f.gol.style);
  const styles = new Set(DIGIT_SECTIONS.map((d) => f[d].style));
  if (styles.size > 1) return S.henna.designName(back, null);
  return S.henna.designName(back, styleName('index', f.index.style));
}

/*
 * The soft region a chosen section is highlighted with (left open hand, image units). Each stays
 * inside the hand's outline by construction: fingers are round-ended capsules along the digit from
 * the tip to the knuckles (a little narrower than the finger), the back of the hand an ellipse around
 * the design, the wrist a rounded band across the cuff.
 */
export type Region =
  | { kind: 'capsule'; x1: number; y1: number; x2: number; y2: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'band'; x: number; y: number; w: number; h: number };

const FINGER_REGION: Record<string, Region> = {
  thumb: { kind: 'capsule', x1: 850, y1: 648, x2: 742, y2: 764, r: 32 },
  index: { kind: 'capsule', x1: 631, y1: 190, x2: 606, y2: 520, r: 37 },
  middle: { kind: 'capsule', x1: 495, y1: 100, x2: 481, y2: 505, r: 37 },
  ring: { kind: 'capsule', x1: 354, y1: 170, x2: 360, y2: 495, r: 33 },
  pinky: { kind: 'capsule', x1: 217, y1: 305, x2: 240, y2: 540, r: 31 },
};

export function regionOf(s: Section, style: string): Region {
  const [x, y, w, h] = boundsOf(s, style);
  if (s === 'gol') return { kind: 'ellipse', cx: x + w / 2, cy: y + h / 2, rx: w / 2 + 16, ry: h / 2 + 16 };
  if (s === 'cuff') return { kind: 'band', x: x - 12, y: y - 12, w: w + 24, h: h + 24 };
  return FINGER_REGION[s];
}
