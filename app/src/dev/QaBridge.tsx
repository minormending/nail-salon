import { useEffect } from 'react';

import { markGatePassed } from '../lib/gate';
import { useStore, type ToneId } from '../state/store';
import { makeFixtures, type Fixture } from './fixtures';
import { setQaUi } from './qa';

/** The first fixture (from the page's query) is shown once per page load. */
let started = false;

const TONES: ToneId[] = ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'];

export type QaItem = Pick<Fixture, 'name' | 'group' | 'label' | 'route'>;
declare global {
  interface Window {
    __paisley?: { list(): QaItem[]; select(name: string, tone: string): void; tone(tone: string): void };
    /** The checker's query (?fixture=…&tone=…), kept by the inline script the QA export adds. */
    __QA_QUERY?: string;
  }
}

/**
 * Mounted only in a QA build. Lets the checker page (qa/shell.html) list the fixtures and show one:
 * it sets the store and the screen's starting UI state, then opens the route.
 */
export function QaBridge() {
  useEffect(() => {
    const fixtures = makeFixtures();
    const byName = new Map(fixtures.map((f) => [f.name, f]));
    const tone = (t: string): ToneId => (TONES.includes(t as ToneId) ? (t as ToneId) : 't0');

    const select = (name: string, t: string) => {
      const f = byName.get(name);
      if (!f) throw new Error(`Unknown fixture: ${name}`);
      setQaUi(f.ui);
      if (f.gate) markGatePassed();
      useStore.setState(f.state(tone(t), Date.now()));
      // The router follows the URL (popstate). Going through another screen first unmounts this
      // one, so showing the same route again starts it fresh. (Not an unknown path: that swaps out
      // the whole root layout, this bridge included.)
      let path = '/' + f.route.replace(/(^|\/)index$/, '');
      const rest: Record<string, string> = { ...(f.params ?? {}) };
      path = path.replace(/\[(\w+)\]/g, (_, k: string) => {
        const v = rest[k] ?? '';
        delete rest[k];
        return encodeURIComponent(v);
      });
      const query = new URLSearchParams(rest).toString();
      const visit = (to: string) => {
        window.history.replaceState(null, '', to);
        window.dispatchEvent(new PopStateEvent('popstate'));
      };
      visit(path === '/unlock' ? '/gate' : '/unlock');
      setTimeout(() => visit(path + (query ? `?${query}` : '')), 30);
      document.title = `Paisley QA · ${f.label}`;
    };

    window.__paisley = {
      list: () => fixtures.map(({ name, group, label, route }) => ({ name, group, label, route })),
      select,
      tone: (t) => useStore.setState({ tone: tone(t), items: useStore.getState().items.map((it) => ({ ...it, tone: tone(t) })) }),
    };

    const q = new URLSearchParams(window.__QA_QUERY ?? '');
    const first = q.get('fixture');
    if (!started && first && byName.has(first)) select(first, q.get('tone') ?? 't0');
    started = true;
    return () => {
      delete window.__paisley;
    };
  }, []);

  return null;
}
