export type Attribution = Partial<
  Record<
    "utm_source" | "utm_medium" | "utm_campaign" | "utm_term" | "utm_content" | "gclid",
    string
  >
>;

const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid"
] as const;

export function parseAttributionParams(search: string): Attribution {
  const params = new URLSearchParams(search);
  const result: Attribution = {};

  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key);
    if (value) {
      result[key] = value;
    }
  }

  return result;
}

export function parseStoredAttribution(raw: string | null): Attribution {
  if (!raw) return {};

  try {
    const stored: unknown = JSON.parse(raw);
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return {};

    const values = stored as Record<string, unknown>;
    const result: Attribution = {};
    for (const key of ATTRIBUTION_KEYS) {
      const value = values[key];
      if (typeof value === "string" && value) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

export function mergeFirstTouchAttribution(
  stored: Attribution = {},
  current: Attribution = {}
): Attribution {
  return { ...current, ...stored };
}
