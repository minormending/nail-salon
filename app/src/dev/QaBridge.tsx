import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';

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
  return Platform.OS === 'web' ? <WebBridge /> : <LinkBridge />;
}

const toneOf = (t: string | null): ToneId => (TONES.includes(t as ToneId) ? (t as ToneId) : 't0');

/**
 * On a phone (the App Store picture build): paisley://qa?fixture=henna-mixed@t5 shows that fixture in that skin tone, then puts the label
 * "ready:henna-mixed@t5" on the screen for the tool that takes the pictures. app/+native-intent.ts keeps the router off these links.
 */
function LinkBridge() {
  const [ready, setReady] = useState('');
  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const show = (url?: string | null) => {
      const q = url?.includes('://qa?') ? new URLSearchParams(url.split('?')[1]) : null;
      const name = q?.get('fixture') ?? '';
      const [fixture, tone] = name.split('@');
      const f = makeFixtures().find((x) => x.name === fixture);
      if (!f) return;
      timers.forEach(clearTimeout);
      setReady('');
      setQaUi(f.ui);
      if (f.gate) markGatePassed();
      useStore.setState(f.state(toneOf(tone ?? 't3'), Date.now()));
      const pathname = '/' + f.route.replace(/(^|\/)index$/, '');
      // through another screen first, so the same screen starts fresh
      router.replace(pathname === '/unlock' ? '/gate' : '/unlock');
      timers = [
        setTimeout(() => router.replace({ pathname, params: f.params } as never), 60),
        setTimeout(() => setReady(name), 1100),
      ];
    };
    Linking.getInitialURL().then(show);
    const sub = Linking.addEventListener('url', (e) => show(e.url));
    return () => {
      sub.remove();
      timers.forEach(clearTimeout);
    };
  }, []);
  return ready ? (
    <View accessible accessibilityLabel={`ready:${ready}`} pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, width: 2, height: 2, zIndex: 1 }} />
  ) : null;
}

function WebBridge() {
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
