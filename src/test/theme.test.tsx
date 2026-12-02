import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "@/lib/theme";

function Control() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}</button>;
}
afterEach(() => { cleanup(); vi.restoreAllMocks(); document.documentElement.classList.remove("dark"); });
it("restores a saved theme and persists the next selection", () => {
  const setItem = vi.fn();
  vi.spyOn(window, "localStorage", "get").mockReturnValue({ getItem: () => "dark", setItem } as unknown as Storage);
  render(<ThemeProvider><Control /></ThemeProvider>);
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "dark" }));
  expect(document.documentElement.classList.contains("dark")).toBe(false);
  expect(setItem).toHaveBeenCalledWith("riwaq-theme", "light");
});
it("still switches when storage is blocked", () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => { throw new Error("blocked"); });
  render(<ThemeProvider><Control /></ThemeProvider>);
  const button = screen.getByRole("button");
  const previous = button.textContent;
  fireEvent.click(button);
  expect(button.textContent).not.toBe(previous);
});
