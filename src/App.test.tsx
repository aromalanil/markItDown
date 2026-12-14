import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import App from "./App";
import themeData from "./data/theme";

vi.mock("virtual:pwa-register", () => ({
  registerSW: vi.fn(),
}));

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.className = "";
    document.body.removeAttribute("style");

    if (!document.getElementById("code-stylesheet")) {
      const link = document.createElement("link");
      link.id = "code-stylesheet";
      link.rel = "stylesheet";
      link.href = "/styles/light.css";
      document.head.appendChild(link);
    } else {
      document
        .getElementById("code-stylesheet")
        ?.setAttribute("href", "/styles/light.css");
    }
  });

  it("renders navbar, editor, and preview panes", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /markItDown/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^markdown$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^preview$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /github repository/i })
    ).toHaveAttribute("href", "https://github.com/aromalanil/markItDown");
  });

  it("updates sanitized HTML preview when typing and strips unsafe HTML", () => {
    render(<App />);
    const editor = screen.getByRole("textbox", { name: /markdown editor/i });

    fireEvent.change(editor, {
      target: {
        value: '# Updated Heading\n\n<script>alert("xss")</script><img src=x onerror=alert(1)>',
      },
    });

    const preview = document.getElementById("preview")!;
    expect(
      screen.getByRole("heading", { name: "Updated Heading" })
    ).toBeInTheDocument();
    expect(preview.querySelector("script")).toBeNull();
    expect(preview.querySelector("img")?.getAttribute("onerror")).toBeNull();
  });

  it("clears editor and restores focus on Clean click", async () => {
    const user = userEvent.setup();
    render(<App />);
    const editor = screen.getByRole("textbox", { name: /markdown editor/i });
    const cleanBtn = screen.getByRole("button", { name: /clean/i });

    await user.click(cleanBtn);

    expect(editor).toHaveValue("");
    expect(editor).toHaveFocus();
  });

  it("copies markdown to clipboard and shows snackbar notification", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<App />);
    const copyBtn = screen.getByRole("button", { name: /copy to clipboard/i });
    await user.click(copyBtn);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(
      await screen.findByText(/the markdown is copied to your clipboard/i)
    ).toBeInTheDocument();
  });

  it("switches themes, dark mode, and code dark mode", async () => {
    const user = userEvent.setup();
    render(<App />);

    const themeBtn = screen.getByRole("button", { name: /change theme/i });
    await user.click(themeBtn);

    const purpleThemeBtn = screen.getByRole("button", {
      name: /select purple theme/i,
    });
    await user.click(purpleThemeBtn);

    expect(document.body.style.getPropertyValue("--primary-color")).toBe(
      "#9c27b0"
    );

    const darkModeSwitch = screen.getByRole("switch", { name: /^dark mode$/i });
    await user.click(darkModeSwitch);

    expect(document.body.classList.contains("dark")).toBe(true);
    expect(
      document.getElementById("code-stylesheet")?.getAttribute("href")
    ).toBe("/styles/dark.css");

    const codeDarkSwitch = screen.getByRole("switch", {
      name: /code dark mode/i,
    });
    await user.click(codeDarkSwitch);
    expect(
      document.getElementById("code-stylesheet")?.getAttribute("href")
    ).toBe("/styles/light.css");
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
