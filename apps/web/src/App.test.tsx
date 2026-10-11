import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import userEvent from "@testing-library/user-event";
import App from "./App";

test("counter starts at zero", () => {
  render(<App />);

  const button = screen.getByRole("button", {
    name: /count is 0/i,
  });

  expect(button).toBeInTheDocument();
});

test('counter increases after clicking', async() => {
    const user = userEvent.setup();

    render(<App />);

    const button = screen.getByRole('button', {
        name: /count is 0/i,
    });

    await user.click(button);

    expect(screen.getByRole('button', {
        name: /count is 1/i,
    })).toBeInTheDocument();
});