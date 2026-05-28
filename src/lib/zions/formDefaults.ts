// Lightweight per-user form defaults stored in localStorage.
// Lets Employee Portal forms auto-populate fields the caregiver enters
// every shift (their initials, the individual they serve, place of service,
// vehicle plate, physician info, etc.) without re-typing.

const PREFIX = "focusos.formDefaults.v1";

function key(userId: string | undefined, formKey: string) {
  return `${PREFIX}.${userId || "anon"}.${formKey}`;
}

export function getFormDefaults<T extends Record<string, any>>(
  userId: string | undefined,
  formKey: string,
): Partial<T> {
  try {
    const raw = localStorage.getItem(key(userId, formKey));
    return raw ? (JSON.parse(raw) as Partial<T>) : {};
  } catch {
    return {};
  }
}

/** Merge: only fill empty/falsy fields on the form; never overwrite user input. */
export function applyDefaults<T extends Record<string, any>>(
  form: T,
  defaults: Partial<T>,
): T {
  const out: any = { ...form };
  for (const k of Object.keys(defaults)) {
    const cur = out[k];
    if (cur === undefined || cur === null || cur === "") {
      out[k] = (defaults as any)[k];
    }
  }
  return out;
}

/** Save sticky fields after a successful submit. Picks only the listed keys
 *  and only stores non-empty values. */
export function saveFormDefaults<T extends Record<string, any>>(
  userId: string | undefined,
  formKey: string,
  source: T,
  keys: (keyof T)[],
) {
  try {
    const existing = getFormDefaults<T>(userId, formKey);
    const next: any = { ...existing };
    for (const k of keys) {
      const v = source[k];
      if (v !== undefined && v !== null && v !== "") next[k] = v;
    }
    localStorage.setItem(key(userId, formKey), JSON.stringify(next));
  } catch {
    /* ignore quota / disabled storage */
  }
}

export function clearFormDefaults(userId: string | undefined, formKey: string) {
  try { localStorage.removeItem(key(userId, formKey)); } catch {}
}
