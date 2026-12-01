import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import PageError from "./error";

test("announces that the page did not load", () => {
  render(<PageError retry={() => {}} />);

  expect(screen.getByRole("alert").textContent).toContain(
    "This page did not load",
  );
});

test("loads the page again", () => {
  const retry = vi.fn();
  render(<PageError retry={retry} />);

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(retry).toHaveBeenCalledOnce();
});
