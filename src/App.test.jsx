import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import App from "./App";
import themeData from "./data/theme";

vi.mock("virtual:pwa-register", () => ({
  registerSW: vi.fn(),
}));

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders navbar, editor, and preview panes", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /markItDown/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /markdown/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /preview/i })).toBeInTheDocument();
  });

  it("falls back to default theme when localStorage theme is invalid", () => {
    localStorage.setItem("theme", JSON.stringify("dark"));
    localStorage.setItem("isDarkMode", JSON.stringify("invalid"));

    render(<App />);

    expect(document.body.style.getPropertyValue("--primary-color")).toBe(
      themeData[0].primaryColor
    );
    expect(document.body.style.getPropertyValue("--accent-color")).toBe(
      themeData[0].accentColor
    );
    expect(document.body.classList.contains("dark")).toBe(false);
  });
});
