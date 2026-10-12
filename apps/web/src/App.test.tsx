import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App";

test('homepage has a main heading', () => {
    render(<App />);

    const heading = screen.getByRole('heading', {
        level: 1,
        name: /syntaqma/i,
    });

    expect(heading).toBeInTheDocument();
});

test('homepage has a start button', () => {
    render(<App />);

    const button = screen.getByRole('button', {
        name: /bắt đầu/i,
    });

    expect(button).toBeInTheDocument();
});

