/** Frames between two looks at the page's variables, so a theme change is picked up within a second. */
export const REFRESH = 40;

/** The first of `names` that the style sets, or `""`. */
export const read = (style: CSSStyleDeclaration, ...names: string[]): string => {
  for (const name of names) {
    const value = style.getPropertyValue(name).trim();
    if (value) return value;
  }
  return "";
};
