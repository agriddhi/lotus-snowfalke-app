import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Avatar, LotusMark, Modal, PetDisplay } from "./ui";

describe("design-system primitives", () => {
  it("LotusMark renders a decorative SVG", () => {
    const html = renderToStaticMarkup(<LotusMark />);
    expect(html).toContain("<svg");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("lotus-mark");
  });

  it("Avatar links to settings with an accessible label", () => {
    const html = renderToStaticMarkup(<Avatar label="Open profile settings" initial="M" />);
    expect(html).toContain('href="/lotus/settings"');
    expect(html).toContain('aria-label="Open profile settings"');
    expect(html).toContain(">M<");
  });

  it("PetDisplay is the single labelled pet character", () => {
    const html = renderToStaticMarkup(<PetDisplay />);
    expect(html).toContain('role="img"');
    expect(html).toContain("Your Lotus pet");
  });

  it("Modal renders dialog semantics only when open", () => {
    const closed = renderToStaticMarkup(
      <Modal open={false} title="Reset pet?" onClose={() => {}}>
        <p>Body</p>
      </Modal>,
    );
    expect(closed).toBe("");

    const open = renderToStaticMarkup(
      <Modal open title="Reset pet?" onClose={() => {}}>
        <p>Body</p>
      </Modal>,
    );
    expect(open).toContain('role="dialog"');
    expect(open).toContain('aria-modal="true"');
    expect(open).toContain("Reset pet?");
    expect(open).toContain("Body");
  });
});
