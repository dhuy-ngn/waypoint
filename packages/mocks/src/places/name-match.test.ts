import { expect, test } from "vitest";
import { nameStartsWith } from "./name-match";

test.each([
  ["Da Lat", "da lat"],
  ["Da Lat", "Đà Lạt"],
  // `Ð`, which looks like `Đ` but is another character.
  ["Da Lat", "Ðà"],
  ["Đà Nẵng", "da nang"],
  // Letters and accents typed or stored as separate characters.
  ["Da Lat", "Đà Lạt".normalize("NFD")],
  ["Đà Lạt".normalize("NFD"), "da lat"],
  ["Zürich", "zurich"],
  ["Tromsø", "tromso"],
  ["Łódź", "lodz"],
  ["Straße", "strasse"],
])("%s starts with %s", (name, query) => {
  expect(nameStartsWith(name, query)).toBe(true);
});

test.each([
  ["Hanoi", "noi"],
  ["Hanoi", "ha noi"],
  ["Da Lat", "Da Lat City"],
])("%s does not start with %s", (name, query) => {
  expect(nameStartsWith(name, query)).toBe(false);
});

// Known limits, kept as tests so that a change in them is noticed.
test("misses a match when the matching text differs in length", () => {
  expect(nameStartsWith("Straße", "strass")).toBe(false);
});

test("ignores the Japanese mark that tells が from か", () => {
  expect(nameStartsWith("がまごおり", "か")).toBe(true);
});
