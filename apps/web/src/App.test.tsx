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

test('homepage has three explore sections', () => {
    render(<App />);

    const headings = screen.getAllByRole('heading', {level: 2});

    expect(headings).toHaveLength(3);
});

test('homepage link exists and link to homepage', () => {
    render(<App />);

    const link = screen.getByRole('link', {name: /syntaqma/i});

    expect(link).toHaveAttribute('href', '#home-start');
    expect(document.getElementById('home-start')).toBeInTheDocument();
});

test('explore link exists and link to exploration', () => {
    render(<App />);

    const link = screen.getByRole('link', {name: /khám phá/i});

    expect(link).toHaveAttribute('href', '#explore');
    expect(document.getElementById('explore')).toBeInTheDocument();
})