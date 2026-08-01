/**
 * Pure helpers for the Content Editor key/value layer.
 * No component imports allowed in this file.
 */

/** Build a fully-qualified content key: `namespace.field` */
export function contentKey(namespace: string, field: string): string {
  return `${namespace}.${field}`;
}

/** True when a saved override is usable (not null/blank). */
export function isMeaningful(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Overlay saved values on a defaults object for a namespace.
 * Blank / missing overrides are ignored so nothing ever renders empty.
 *
 *   mergeNamespace("home.hero", { title: "Hi" }, { "home.hero.title": "Hello" })
 *   // => { title: "Hello" }
 */
export function mergeNamespace<T extends Record<string, string>>(
  namespace: string,
  defaults: T,
  overrides: Record<string, string | null | undefined> | undefined | null
): T {
  if (!overrides) return { ...defaults };
  const merged: Record<string, string> = { ...defaults };
  for (const field of Object.keys(defaults)) {
    const override = overrides[contentKey(namespace, field)];
    if (isMeaningful(override)) merged[field] = override.trim();
  }
  return merged as T;
}

const IMAGE_HINT = /(image|logo|photo|poster|avatar|banner|thumbnail)/i;
const URL_HINT = /(url|href|link)$/i;

export type ContentKind = "text" | "longtext" | "image" | "url";

/** Auto-detect the editing control for a field from its key + default value. */
export function detectKind(field: string, defaultValue = ""): ContentKind {
  if (IMAGE_HINT.test(field)) return "image";
  if (URL_HINT.test(field)) return "url";
  if (defaultValue.length > 120) return "longtext";
  return "text";
}

/** Turn `heroSubheadline` / `hero_subheadline` into "Hero Subheadline". */
export function humanizeField(field: string): string {
  return field
    .replace(/[_.-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
