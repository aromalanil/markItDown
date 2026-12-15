import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import themeData from "./data/theme";
import { MOBILE_MEDIA_QUERY } from "./hooks/useIsMobile";

vi.mock("virtual:pwa-register", () => ({
  registerSW: vi.fn(),
}));

const mockViewport = (isMobile: boolean) => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === MOBILE_MEDIA_QUERY ? isMobile : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.body.className = "";
    document.body.removeAttribute("style");
    mockViewport(false);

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

  it("updates sanitized HTML preview when typing, strips unsafe HTML, and enforces external link attributes", () => {
    render(<App />);
    const editor = screen.getByRole("textbox", { name: /markdown editor/i });

    fireEvent.change(editor, {
      target: {
        value:
          '# Updated Heading\n\n[Docs](https://example.com) [Top](#updated-heading)\n\n| Left | Center | Right |\n| :--- | :---: | ---: |\n| A | B | C |\n\n<script>alert("xss")</script><img src=x onerror=alert(1)>',
      },
    });

    const preview = document.getElementById("preview")!;
    expect(
      screen.getByRole("heading", { name: "Updated Heading" })
    ).toBeInTheDocument();
    expect(preview.querySelector("script")).toBeNull();
    expect(preview.querySelector("img")?.getAttribute("onerror")).toBeNull();

    const externalLink = screen.getByRole("link", { name: "Docs" });
    expect(externalLink).toHaveAttribute("target", "_blank");
    expect(externalLink).toHaveAttribute("rel", "noopener noreferrer");

    const anchorLink = screen.getByRole("link", { name: "Top" });
    expect(anchorLink).not.toHaveAttribute("target");

    const headerCells = preview.querySelectorAll("th");
    expect(headerCells[1]).toHaveAttribute("align", "center");
    expect(headerCells[2]).toHaveAttribute("align", "right");
  });

  it("clears editor, restores focus on Clear click, supports Undo, and disables copy when empty", async () => {
    const user = userEvent.setup();
    render(<App />);
    const editor = screen.getByRole("textbox", { name: /markdown editor/i });
    fireEvent.change(editor, { target: { value: "# Keep me" } });

    const clearBtn = screen.getByRole("button", { name: /clear editor/i });
    await user.click(clearBtn);

    expect(editor).toHaveValue("");
    expect(editor).toHaveFocus();
    expect(
      screen.getByRole("button", { name: /copy to clipboard/i })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /download markdown/i })
    ).toBeDisabled();

    const undoBtn = await screen.findByRole("button", { name: /undo/i });
    await user.click(undoBtn);

    expect(editor).toHaveValue("# Keep me");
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

  it("renders Markdown/Preview tabs on compact viewports, preserves editor content, and opens sidenav drawer", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    render(<App />);

    // Desktop top-right controls move into drawer on mobile & tablet
    expect(
      screen.queryByRole("button", { name: /change theme/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /^markdown$/i })
    ).not.toBeInTheDocument();

    const markdownTab = screen.getByRole("tab", { name: /^markdown$/i });
    const previewTab = screen.getByRole("tab", { name: /^preview$/i });
    expect(markdownTab).toHaveAttribute("aria-selected", "true");
    expect(previewTab).toHaveAttribute("aria-selected", "false");

    const editor = screen.getByRole("textbox", { name: /markdown editor/i });
    fireEvent.change(editor, { target: { value: "# Mobile Draft" } });
    editor.focus();
    expect(editor).toHaveFocus();

    await user.click(previewTab);
    expect(previewTab).toHaveAttribute("aria-selected", "true");
    expect(editor).not.toHaveFocus();
    expect(
      screen.getByRole("heading", { name: "Mobile Draft" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /download html/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /fullscreen/i })
    ).not.toBeInTheDocument();

    await user.click(markdownTab);
    expect(screen.getByRole("textbox", { name: /markdown editor/i })).toHaveValue(
      "# Mobile Draft"
    );

    // Open compact navigation drawer
    await user.click(
      screen.getByRole("button", { name: /open navigation menu/i })
    );
    expect(await screen.findByText(/^theme$/i)).toBeInTheDocument();
    expect(screen.queryByText("Current Draft")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /github repository/i })
    ).toHaveAttribute("target", "_blank");

    await user.click(
      screen.getByRole("button", { name: /select purple theme/i })
    );
    expect(document.body.style.getPropertyValue("--primary-color")).toBe(
      "#9c27b0"
    );
  });
});
