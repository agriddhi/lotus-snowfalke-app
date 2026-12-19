import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PixelCat } from "./pixel-cat";

describe("PixelCat (Milestone 7 sanctuary art)", () => {
  it("renders an original pixel-grid cat with open blinking eyes in idle", () => {
    const html = renderToStaticMarkup(<PixelCat animation="idle" />);
    expect(html).toContain("pixel-art cat");
    expect(html).toContain("pet-eyes");
    // Hundreds of pixel rects from the map + whiskers.
    expect(html.match(/<rect/g)?.length ?? 0).toBeGreaterThan(100);
  });

  it("sleep uses closed eyes instead of the open-eye group", () => {
    const html = renderToStaticMarkup(<PixelCat animation="sleep" />);
    expect(html).not.toContain("pet-eyes");
    expect(html).toContain('height="10"');
  });

  it("outfit overlays render their pixel fills", () => {
    const sweater = renderToStaticMarkup(
      <PixelCat animation="walk" outfitId="spring-sweater" />,
    );
    expect(sweater).toContain("#f6a5c0");
    const hoodie = renderToStaticMarkup(
      <PixelCat animation="jump" outfitId="star-hoodie" equipped={["crown", "bow"]} />,
    );
    expect(hoodie).toContain("#cdbcF2");
    expect(hoodie).toContain("#ffce54"); // crown
    expect(hoodie).toContain("#f28bab"); // bow
  });
});
