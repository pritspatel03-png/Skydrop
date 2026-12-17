import en from '../locales/en.json';

const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : s;

export type TFn = (key: keyof typeof en, vars?: Record<string, string | number>) => string;

export function useT(): TFn {
  return (key, vars) => fill(en[key] ?? String(key), vars);
}
