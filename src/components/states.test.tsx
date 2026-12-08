import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EmptyState, ErrorState, LoadingState, SuccessState } from "./states";

describe("accessible shared states", () => {
  it("renders a polite busy loading state with hidden decoration", () => {
    const html = renderToStaticMarkup(<LoadingState title="Loading habits" />);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("Loading habits");
    expect(html).toContain('aria-hidden="true"');
  });

  it("renders calm empty + success states without punitive language", () => {
    const empty = renderToStaticMarkup(
      <EmptyState title="Nothing here yet" description="Start when ready." />,
    );
    const success = renderToStaticMarkup(
      <SuccessState title="Saved" description="Your change was saved." />,
    );

    expect(empty).toContain("Nothing here yet");
    expect(empty).toContain("Start when ready.");
    expect(success).toContain('role="status"');
    expect(`${empty}${success}`.toLowerCase()).not.toMatch(
      /failed|shame|guilt|missed|streak lost/,
    );
  });

  it("renders an alert error without exposing sensitive details", () => {
    const html = renderToStaticMarkup(
      <ErrorState title="Could not load" description="Try again." />,
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain("Could not load");
    expect(html).not.toContain("Retry");
  });

  it("renders Retry only when a real handler is supplied", () => {
    const html = renderToStaticMarkup(
      <ErrorState title="Could not load" onRetry={vi.fn()} />,
    );
    expect(html).toContain("<button");
    expect(html).toContain('type="button"');
    expect(html).toContain("Retry");
  });
});
