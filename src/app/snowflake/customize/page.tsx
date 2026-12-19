import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { PreviewHero } from "@/components/snowflake-preview";

const PLANNED_ITEMS = [
  { icon: "❄", name: "Snowflake frames", note: "Decorative borders for your future profile" },
  { icon: "🪩", name: "Profile sparkles", note: "Opt-in shimmer respecting reduced-motion" },
  { icon: "🦉", name: "Corner mascots", note: "Extra gentle characters for each corner (your pet stays the star)" },
] as const;

export default function SnowflakeCustomizePage() {
  return (
    <>
      <PreviewHero
        icon="🪩"
        title="Customize"
        lede="Snowflake will get its own frames and flourishes later. The theme system below is real and shared: changing it here changes it everywhere in Lotus + Snowflake, on this device, right now."
      />

      <section className="panel snowflake-panel" aria-labelledby="customize-theme-heading">
        <h2 id="customize-theme-heading">Your theme — available today ♡</h2>
        <p>
          Pixel Kawaii and Minimalist are fully working across both spaces,
          together with the animation-effects toggle. Try them — this is
          the same control as in your{" "}
          <Link href="/lotus/settings">Settings</Link>, not a preview of
          one.
        </p>
        <ThemeToggle />
      </section>

      <section className="panel snowflake-panel" aria-labelledby="customize-planned-heading">
        <h2 id="customize-planned-heading">Planned Snowflake items (coming soon)</h2>
        <div className="support-grid">
          {PLANNED_ITEMS.map((item) => (
            <article className="empty-state" key={item.name}>
              <p className="home-card-icon" aria-hidden="true">{item.icon}</p>
              <h3>{item.name}</h3>
              <p className="motion-note">{item.note}</p>
              <span className="status-chip">Coming soon</span>
            </article>
          ))}
        </div>
        <p className="motion-note">
          Planned items are decorative previews — they cannot be bought,
          equipped, or previewed on a real profile yet. When they arrive,
          customization will follow the same rules as the Pet Sanctuary:
          earned points only, server-checked, never real money.
        </p>
      </section>

      <section className="empty-state" aria-labelledby="customize-pet-heading">
        <h2 id="customize-pet-heading">Customizing today, in Lotus</h2>
        <p>
          Outfits, backgrounds, decorations, and room objects for your pet
          already work in the <Link href="/lotus/pet">Pet Sanctuary</Link>{" "}
          — the real customization system Snowflake items will grow from.
        </p>
      </section>
    </>
  );
}
