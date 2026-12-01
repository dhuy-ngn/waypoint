import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

// The tests run in order, so the second one sees what the first one left.
test("renders into the page", () => {
  render(<p>Kyoto</p>);
  expect(screen.getByText("Kyoto")).toBeDefined();
});

test("nothing from the test before is left", () => {
  expect(document.body.innerHTML).toBe("");
});
