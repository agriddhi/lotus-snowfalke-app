import Link from "next/link";
import { PreviewHero } from "@/components/snowflake-preview";

const PLANNED_TOOLS = [
  { icon: "🖌️", name: "Little canvas", note: "Simple pixel-friendly drawing on your device" },
  { icon: "✎", name: "Writing nook", note: "Prompts and drafts you can keep private or share" },
  { icon: "🖼️", name: "Photo frames", note: "Decorate photos with sanctuary-style frames" },
  { icon: "🎵", name: "Mood boards", note: "Collages for feelings, seasons, and wishes" },
] as const;

export default function SnowflakeStudioPage() {
  return (
    <>
      <PreviewHero
        icon="🎨"
        title="Creative studio"
        lede="A shared creative studio for drawing, writing, and little made things. The tools below are planned — the canvas is a preview frame, not a working editor, and nothing you sketch here today is saved or shared."
      />
      <section className="panel snowflake-panel" aria-labelledby="studio-tools-heading">
        <h2 id="studio-tools-heading">Planned tools (coming soon)</h2>
        <div className="support-grid">
          {PLANNED_TOOLS.map((tool) => (
            <article className="empty-state" key={tool.name}>
              <p className="home-card-icon" aria-hidden="true">{tool.icon}</p>
              <h3>{tool.name}</h3>
              <p className="motion-note">{tool.note}</p>
              <span className="status-chip">Coming soon</span>
            </article>
          ))}
        </div>
      </section>
      <section className="panel snowflake-panel" aria-labelledby="studio-canvas-heading">
        <h2 id="studio-canvas-heading">Canvas preview</h2>
        <div className="snowflake-canvas-mock" aria-hidden="true">
          <span>❄</span>
          <span>🪷</span>
          <span>✨</span>
        </div>
        <p className="motion-note">
          Decorative preview only — this canvas does not draw, save, or
          share anything. Creations made in the future studio will be
          private by default, with sharing entirely your choice.
        </p>
      </section>
      <section className="empty-state" aria-labelledby="studio-today-heading">
        <h2 id="studio-today-heading">Creative today, in Lotus</h2>
        <p>
          Your <Link href="/lotus/journal">journal</Link> already has
          guided prompts, and your pet&apos;s{" "}
          <Link href="/lotus/pet">sanctuary</Link> can be decorated now.
          The studio will build on those rather than replace them.
        </p>
      </section>
    </>
  );
}
