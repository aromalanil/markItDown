import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import themeData from "./data/theme";

vi.mock("virtual:pwa-register", () => ({
  registerSW: vi.fn(),
}));

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.body.className = "";
    document.body.removeAttribute("style");

    let themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeColorMeta) {
      themeColorMeta = document.createElement("meta");
      themeColorMeta.setAttribute("name", "theme-color");
      document.head.appendChild(themeColorMeta);
    }
    themeColorMeta.setAttribute("content", "#3f51b5");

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
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
    ).toBe("#9c27b0");

    const darkModeSwitch = screen.getByRole("switch", { name: /^dark mode$/i });
    await user.click(darkModeSwitch);

    expect(document.body.classList.contains("dark")).toBe(true);
    expect(document.body.style.getPropertyValue("--link-color")).toBe(
      "#ce93d8"
    );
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

  it("uses accessible light-mode link color for Github theme and renders 101 Md logo", () => {
    localStorage.setItem(
      "theme",
      JSON.stringify(themeData.find((t) => t.name === "Github"))
    );

    const { container } = render(<App />);

    expect(document.body.style.getPropertyValue("--link-color")).toBe(
      "#0969da"
    );
    const logoSvg = container.querySelector("nav svg");
    expect(logoSvg).not.toBeNull();
    expect(logoSvg?.textContent).toContain("101");
    expect(logoSvg?.textContent).toContain("Md");
  });

  it("shows update prompt snackbar when a new service worker is ready", async () => {
    const updateFn = vi.fn().mockResolvedValue(undefined);
    let capturedCallbacks: { onNeedRefresh?: () => void } | undefined;
    vi.mocked(registerSW).mockImplementation((opts) => {
      capturedCallbacks = opts;
      return updateFn;
    });

    const user = userEvent.setup();
    render(<App />);

    act(() => {
      capturedCallbacks?.onNeedRefresh?.();
    });

    expect(
      await screen.findByText(/a new version of markitdown is available/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /reload/i }));
    expect(updateFn).toHaveBeenCalledWith(true);
  });
});
