/**
 * The QA checker (qa/ at the repo root) is a web export of the app built with EXPO_PUBLIC_QA=1.
 * Metro inlines this exact access, so store and OTA builds (which never set it) compile every
 * QA branch away.
 */
export const qaBuild = () => process.env.EXPO_PUBLIC_QA === '1';

let ui: Record<string, unknown> = {};

/**
 * A screen's starting UI state from the QA fixture being shown (a tool, a mode, the chosen hand),
 * or undefined (always, outside a QA build). Screens read it in their useState initialisers.
 */
export function qaUi<T>(key: string): T | undefined {
  return qaBuild() ? (ui[key] as T | undefined) : undefined;
}

export function setQaUi(next: Record<string, unknown> | undefined) {
  ui = next ?? {};
}
