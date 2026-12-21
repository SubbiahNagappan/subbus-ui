/** Breakpoint keys, smallest first. `base` applies below `sm`. */
export const BREAKPOINTS = ['base', 'sm', 'md', 'lg', 'xl'] as const;

/** sm: 640px, md: 768px, lg: 1024px, xl: 1280px (min-width, mobile-first). */
export type Breakpoint = (typeof BREAKPOINTS)[number];

/** A single value, or per-breakpoint values that cascade upward (mobile-first). */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

/** Keys of the spacing scale in `src/styles/tokens.css` (`--space-<n>`). */
export type SpaceToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16;

const isBreakpointMap = <T>(value: Responsive<T>): value is Partial<Record<Breakpoint, T>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Expands a responsive value into one value per breakpoint. A breakpoint
 * without its own value inherits the nearest smaller one; before the first
 * defined value, `fallback` is used.
 */
export const resolveResponsive = <T>(
  value: Responsive<T> | undefined,
  fallback: T
): Record<Breakpoint, T> => {
  const map: Partial<Record<Breakpoint, T>> =
    value === undefined ? {} : isBreakpointMap(value) ? value : { base: value };

  let current = fallback;
  const result = {} as Record<Breakpoint, T>;
  for (const bp of BREAKPOINTS) {
    if (map[bp] !== undefined) current = map[bp] as T;
    result[bp] = current;
  }
  return result;
};

/** Writes `--<prefix>-<breakpoint>` custom properties for every breakpoint. */
export const toCssVars = (
  prefix: string,
  values: Record<Breakpoint, string>
): Record<string, string> =>
  Object.fromEntries(BREAKPOINTS.map((bp) => [`--${prefix}-${bp}`, values[bp]]));

export const spaceVar = (token: SpaceToken): string => `var(--space-${token})`;
