import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocalDataControls } from "./local-data-controls";
import { ThemeProvider } from "./theme-provider";

describe("local preferences UI", () => {
  it("renders real export + reset controls with honest scope + confirmation ready", () => {
    const html = renderToStaticMarkup(
      <ThemeProvider>
        <LocalDataControls />
      </ThemeProvider>,
    );

    expect(html).toContain("Export local preferences");
    expect(html).toContain("Reset local preferences");
    expect(html).toContain("Only Pixel-kawaii / Minimalist theme");
    expect(html).toContain("No account, journal, check-in");
    expect(html).toContain("health, or other private content");
    expect(html).toContain("On this device");
    expect(html).not.toContain("Confirm reset");
    expect(html).not.toMatch(/disabled|placeholder/i);
  });
});
