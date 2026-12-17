import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("welcome screen (root route)", () => {
  it("renders brand, tagline, and real auth/explore links — no social buttons", () => {
    const html = renderToStaticMarkup(<Home />);

    expect(html).toContain("Lotus");
    expect(html).toContain("Heal. Grow. Connect.");
    expect(html).toContain('href="/auth/signup"');
    expect(html).toContain('href="/auth/login"');
    expect(html).toContain('href="/lotus"');
    expect(html).toContain("Get Started");
    expect(html).toContain("Log In");
    // No fake social-login providers (none configured).
    expect(html).not.toMatch(/google|discord|apple sign/i);
  });
});
