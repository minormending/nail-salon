import { qaBuild } from '../src/dev/qa';

/** Links open their screen as usual. Only in a QA build, paisley://qa?… is left to QaBridge. */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  return qaBuild() && /\bqa\?/.test(path) ? (initial ? '/' : null) : path;
}
