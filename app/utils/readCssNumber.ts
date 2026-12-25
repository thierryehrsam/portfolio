/**
 * Read a numeric CSS custom property.
 * CSS time values are normalized to milliseconds.
 */
export function readCssNumber(
  element: Element | null,
  name: string,
  fallback: number,
): number {
  if (!element) return fallback;

  const raw = getComputedStyle(element).getPropertyValue(name).trim();

  const value = parseFloat(raw);

  if (!Number.isFinite(value)) return fallback;

  if (raw.endsWith("ms")) {
    return value;
  }

  if (raw.endsWith("s")) {
    return value * 1000;
  }

  return value;
}
