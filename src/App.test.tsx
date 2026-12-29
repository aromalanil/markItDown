import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import themeData from "./data/theme";
import { MOBILE_MEDIA_QUERY } from "./hooks/useIsMobile";
import * as workspaceDb from "./utils/workspaceDb";
import { createDefaultWorkspace } from "./utils/workspace";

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
    vi.restoreAllMocks();
    vi.clearAllMocks();
    localStorage.clear();
    document.body.className = "";
    document.body.removeAttribute("style");
    delete window.launchQueue;
    mockViewport(false);
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });

    let themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeColorMeta) {
      themeColorMeta = document.createElement("meta");
      themeColorMeta.setAttribute("name", "theme-color");
      document.head.appendChild(themeColorMeta);
    }
    themeColorMeta.setAttribute("content", "#2d2e35");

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

  it("renders navbar, docked sidebar, editor, and preview panes on desktop", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /^markItDown$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("complementary", { name: /workspace sidebar/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Welcome.md" })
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
    expect(
      screen.getByRole("link", { name: /privacy policy/i })
    ).toHaveAttribute("href", "/privacy.html");
  });

  it("collapses and re-expands docked desktop sidebar cleanly", async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggleBtn = screen.getByRole("button", {
      name: /toggle workspace sidebar/i,
    });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");

    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
    expect(JSON.parse(localStorage.getItem("markitdown:sidebar")!)).toBe(false);

    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
    expect(JSON.parse(localStorage.getItem("markitdown:sidebar")!)).toBe(true);
  });

  it("hydrates persisted desktop sidebar state and keeps mobile drawer state separate", async () => {
    localStorage.setItem("markitdown:sidebar", JSON.stringify(false));
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(
      screen.getByRole("button", { name: /toggle workspace sidebar/i })
    ).toHaveAttribute("aria-expanded", "false");
    unmount();

    mockViewport(true);
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /toggle workspace sidebar/i })
    );
    expect(await screen.findByText(/^files$/i)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("markitdown:sidebar")!)).toBe(false);
  });

  it("supports creating, renaming, switching, and deleting .md files with Undo", async () => {
    const user = userEvent.setup();
    render(<App />);

    const editor = screen.getByRole("textbox", { name: /markdown editor/i });
    fireEvent.change(editor, { target: { value: "# Readme Body" } });

    await user.click(
      screen.getByRole("button", { name: /new markdown file/i })
    );

    const renameInput = await screen.findByRole("textbox", {
      name: /rename untitled\.md/i,
    });
    fireEvent.change(renameInput, { target: { value: "notes.md" } });
    fireEvent.keyDown(renameInput, { key: "Enter" });

    expect(
      await screen.findByRole("button", { name: "notes.md" })
    ).toBeInTheDocument();
    expect(editor).toHaveValue("");

    fireEvent.change(editor, { target: { value: "# Second File" } });

    // Switch back to Welcome.md and confirm both files preserve their content
    await user.click(screen.getByRole("button", { name: "Welcome.md" }));
    expect(editor).toHaveValue("# Readme Body");

    await user.click(screen.getByRole("button", { name: "notes.md" }));
    expect(editor).toHaveValue("# Second File");

    // Delete notes.md then undo
    await user.click(screen.getByRole("button", { name: /delete notes\.md/i }));
    expect(
      screen.queryByRole("button", { name: "notes.md" })
    ).not.toBeInTheDocument();
    expect(editor).toHaveValue("# Readme Body");

    await user.click(await screen.findByRole("button", { name: /undo/i }));
    expect(
      await screen.findByRole("button", { name: "notes.md" })
    ).toBeInTheDocument();
  });

  it("hydrates from IndexedDB, persists on pagehide flush, and handles launchQueue files", async () => {
    const savedState = createDefaultWorkspace("# Saved In IndexedDB");
    vi.spyOn(workspaceDb, "readWorkspaceFromDb").mockResolvedValue(savedState);
    const writeSpy = vi
      .spyOn(workspaceDb, "writeWorkspaceToDb")
      .mockResolvedValue(undefined);

    let launchConsumer:
      | ((params: { files?: ReadonlyArray<{ getFile: () => Promise<File> }> }) => void)
      | undefined;
    window.launchQueue = {
      setConsumer(consumer) {
        launchConsumer = consumer;
      },
    };

    render(<App />);

    const editor = screen.getByRole("textbox", { name: /markdown editor/i });
    await waitFor(() => {
      expect(editor).toHaveValue("# Saved In IndexedDB");
    });

    fireEvent.change(editor, { target: { value: "# Pending Flush" } });
    fireEvent(window, new Event("pagehide"));

    await waitFor(() => {
      expect(writeSpy).toHaveBeenCalled();
    });

    const openedFile = {
      getFile: async () =>
        ({
          name: "launched.md",
          text: async () => "# From OS Handler",
        }) as unknown as File,
    };

    act(() => {
      launchConsumer?.({ files: [openedFile] });
    });

    expect(
      await screen.findByRole("button", { name: "launched.md" })
    ).toBeInTheDocument();
    expect(editor).toHaveValue("# From OS Handler");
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

  it("formats selected text in the editor and preview, then toggles it off", async () => {
    const user = userEvent.setup();
    render(<App />);
    const editor = screen.getByRole<HTMLTextAreaElement>("textbox", {
      name: /markdown editor/i,
    });
    fireEvent.change(editor, { target: { value: "Hello world!" } });
    editor.focus();
    editor.setSelectionRange(6, 11);
    const bold = screen.getByRole("button", { name: "Bold" });

    await user.click(bold);
    expect(editor).toHaveValue("Hello **world**!");
    expect(document.querySelector("#preview strong")).toHaveTextContent("world");
    expect(editor).toHaveFocus();
    expect([editor.selectionStart, editor.selectionEnd]).toEqual([8, 13]);

    await user.click(bold);
    expect(editor).toHaveValue("Hello world!");
    expect([editor.selectionStart, editor.selectionEnd]).toEqual([6, 11]);
    expect(document.querySelector("#preview strong")).toBeNull();
  });

  it("lets keyboard users apply formatting at the caret and type over the placeholder", async () => {
    const user = userEvent.setup();
    render(<App />);
    const editor = screen.getByRole("textbox", { name: /markdown editor/i });
    fireEvent.change(editor, { target: { value: "" } });
    editor.focus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
    await user.keyboard("{Enter}draft");
    expect(editor).toHaveValue("*draft*");
    expect(document.querySelector("#preview em")).toHaveTextContent("draft");
  });

  it("formats lines in the compact Markdown tab and hides formatting in Preview", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    render(<App />);
    const editor = screen.getByRole<HTMLTextAreaElement>("textbox", {
      name: /markdown editor/i,
    });
    fireEvent.change(editor, { target: { value: "one\ntwo\nthree" } });
    editor.setSelectionRange(0, 8);
    await user.click(screen.getByRole("button", { name: "Bulleted list" }));
    expect(editor).toHaveValue("- one\n- two\nthree");
    await user.click(screen.getByRole("tab", { name: "Preview" }));
    expect(screen.queryByRole("toolbar", { name: "Markdown formatting" })).toBeNull();
    expect(document.querySelectorAll("#preview li")).toHaveLength(2);
    await user.click(screen.getByRole("tab", { name: "Markdown" }));
    expect(screen.getByRole("toolbar", { name: "Markdown formatting" })).toBeVisible();
    expect(editor).toHaveValue("- one\n- two\nthree");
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

  it("switches themes, dark mode, and code dark mode from unified sidebar", async () => {
    const user = userEvent.setup();
    render(<App />);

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
    expect(JSON.parse(localStorage.getItem("theme")!).name).toBe("Purple");

    const darkModeSwitch = screen.getByRole("switch", { name: /^dark mode$/i });
    await user.click(darkModeSwitch);

    expect(document.body.classList.contains("dark")).toBe(true);
    expect(document.body.style.getPropertyValue("--link-color")).toBe(
      "#ce93d8"
    );
    expect(
      document.getElementById("code-stylesheet")?.getAttribute("href")
    ).toBe("/styles/dark.css");
    expect(JSON.parse(localStorage.getItem("isDarkMode")!)).toBe(true);
    expect(JSON.parse(localStorage.getItem("codeDarkMode")!)).toBe(true);

    const codeDarkSwitch = screen.getByRole("switch", {
      name: /code dark mode/i,
    });
    await user.click(codeDarkSwitch);
    expect(
      document.getElementById("code-stylesheet")?.getAttribute("href")
    ).toBe("/styles/light.css");
    expect(JSON.parse(localStorage.getItem("codeDarkMode")!)).toBe(false);
    expect(JSON.parse(localStorage.getItem("isDarkMode")!)).toBe(true);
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
    const logoSvg = container.querySelector("nav h3 svg");
    expect(logoSvg).not.toBeNull();
    expect(logoSvg?.textContent).toContain("101");
    expect(logoSvg?.textContent).toContain("Md");
  });

  it("shows update prompt toast when a new service worker is ready", async () => {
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

  it("renders Markdown/Preview tabs on compact viewports and opens drawer with file tree & theme", async () => {
    mockViewport(true);
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    const user = userEvent.setup();
    render(<App />);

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

    await user.click(
      screen.getByRole("button", { name: /toggle workspace sidebar/i })
    );
    expect(await screen.findByText(/^files$/i)).toBeInTheDocument();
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

  it("keeps sidebar explorer full-height with theme footer anchored below keyboard on viewport shrink", async () => {
    mockViewport(true);
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    Object.defineProperty(window, "innerHeight", {
      writable: true,
      configurable: true,
      value: 780,
    });
    const scrollIntoViewMock = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      writable: true,
      value: scrollIntoViewMock,
    });

    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /toggle workspace sidebar/i })
    );

    const explorerSection = await screen.findByRole("region", {
      name: /workspace files/i,
    });
    const explorerStyles = window.getComputedStyle(explorerSection);
    expect(explorerStyles.minHeight).toBe("10.5rem");
    expect(explorerStyles.overflow).toBe("hidden");

    await user.click(
      screen.getByRole("button", { name: /new markdown file/i })
    );

    const renameInput = await screen.findByRole("textbox", {
      name: /rename untitled\.md/i,
    });
    await waitFor(() => {
      expect(renameInput).toHaveFocus();
      expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: "nearest" });
    });

    scrollIntoViewMock.mockClear();
    Object.defineProperty(window, "innerHeight", {
      writable: true,
      configurable: true,
      value: 380,
    });
    fireEvent(window, new Event("resize"));
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: "nearest" });

    const sidebarBody = screen.getByTestId("sidebar-body");
    await waitFor(() => {
      expect(window.getComputedStyle(sidebarBody).minHeight).toBe("780px");
    });
  });
});
