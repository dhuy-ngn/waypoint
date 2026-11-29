// `base` ignores capitals, accent marks, and differences such as `d` and `đ`.
const nameCollator = new Intl.Collator("en", {
  usage: "search",
  sensitivity: "base",
});

/**
 * Whether a place name starts with the query. `Intl.Collator` has no such check,
 * so this compares the query with as many characters from the start of the name.
 * It misses a match where the two differ in length, such as `strass` and
 * `Straße`.
 */
export function nameStartsWith(name: string, query: string): boolean {
  // Composed, so that a letter and its accent count as one character.
  const wanted = query.normalize("NFC");
  const start = name.normalize("NFC").slice(0, wanted.length);
  return nameCollator.compare(start, wanted) === 0;
}
