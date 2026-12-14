import { act, renderHook } from "@testing-library/react";
import useLocalStorage from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns initialValue when key is absent", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    expect(result.current[0]).toBe("default");
  });

  it("reads existing parsed value from localStorage", () => {
    localStorage.setItem("test-key", JSON.stringify({ count: 3 }));
    const { result } = renderHook(() =>
      useLocalStorage("test-key", { count: 0 })
    );
    expect(result.current[0]).toEqual({ count: 3 });
  });

  it("falls back to initialValue when stored value is null, invalid JSON, or fails validation", () => {
    localStorage.setItem("null-key", "null");
    localStorage.setItem("bad-json", "{broken");
    localStorage.setItem("wrong-type", JSON.stringify("dark"));

    const isNumber = (v: unknown): v is number => typeof v === "number";

    const { result: r1 } = renderHook(() => useLocalStorage("null-key", "init"));
    const { result: r2 } = renderHook(() => useLocalStorage("bad-json", "init"));
    const { result: r3 } = renderHook(() =>
      useLocalStorage("wrong-type", 42, isNumber)
    );

    expect(r1.current[0]).toBe("init");
    expect(r2.current[0]).toBe("init");
    expect(r3.current[0]).toBe(42);
  });

  it("updates state and localStorage with direct and functional updates", () => {
    const { result } = renderHook(() => useLocalStorage("counter", 1));

    act(() => {
      result.current[1](5);
    });
    expect(result.current[0]).toBe(5);
    expect(JSON.parse(localStorage.getItem("counter")!)).toBe(5);

    act(() => {
      result.current[1]((prev) => prev + 2);
    });
    expect(result.current[0]).toBe(7);
    expect(JSON.parse(localStorage.getItem("counter")!)).toBe(7);
  });
});
