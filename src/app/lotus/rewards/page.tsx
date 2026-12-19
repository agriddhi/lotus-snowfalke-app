import Link from "next/link";
import { Suspense } from "react";
import { PointsPanel } from "@/components/points-panel";
import {
  PURCHASABLE_ITEMS,
  type AccessoryDefinition,
} from "@/lib/accessories/accessories";
import { getOwnAccessories } from "@/lib/accessories/accessory-service";
import { createSupabaseAccessoryRepository } from "@/lib/accessories/supabase-accessory-repository";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function kindLabel(item: AccessoryDefinition): string {
  switch (item.kind) {
    case "accessory":
      return "Accessory";
    case "outfit":
      return "Outfit";
    case "background":
      return "Background";
    default:
      return "Decoration / room object";
  }
}

async function RewardsCatalogue() {
  if (!isSupabaseConfigured()) {
    return (
      <section className="panel" aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading">Rewards catalogue</h2>
        <p className="motion-note" role="status">
          The shop is not configured on this deployment yet. Prices below
          are the standard catalogue; nothing can be bought right now.
        </p>
        <div className="support-grid">
          {PURCHASABLE_ITEMS.map((item) => (
            <article className="empty-state" key={item.id}>
              <p className="home-card-icon" aria-hidden="true">{item.icon}</p>
              <h3>{item.name}</h3>
              <p className="motion-note">{kindLabel(item)} · {item.price} points</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <section className="panel" aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading">Rewards catalogue</h2>
        <p>
          <Link href="/auth/login">Sign in</Link> to see which rewards your
          balance can unlock. Everything below is bought with earned points
          only — in the{" "}
          <Link href="/lotus/pet">Pet Sanctuary</Link> — and purchases are
          atomic and server-checked, so replaying never double-charges.
        </p>
        <div className="support-grid">
          {PURCHASABLE_ITEMS.map((item) => (
            <article className="empty-state" key={item.id}>
              <p className="home-card-icon" aria-hidden="true">{item.icon}</p>
              <h3>{item.name}</h3>
              <p className="motion-note">{kindLabel(item)} · {item.price} points</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) {
    return (
      <section className="panel" aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading">Rewards catalogue</h2>
        <p className="motion-note" role="status">
          Rewards are unavailable right now — try reloading in a moment.
        </p>
      </section>
    );
  }

  let ownedIds: string[] = [];
  let balance = 0;
  try {
    const statuses = await getOwnAccessories(
      user.id,
      createSupabaseAccessoryRepository(supabase),
    );
    ownedIds = statuses.filter((status) => status.owned).map((status) => status.id);
    balance = await createSupabasePointsRepository(supabase).getBalanceOwn(user.id);
  } catch {
    return (
      <section className="panel" aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading">Rewards catalogue</h2>
        <p className="motion-note" role="status">
          Your rewards could not be loaded right now. Nothing was changed —
          try reloading in a moment.
        </p>
      </section>
    );
  }

  const available = PURCHASABLE_ITEMS.filter(
    (item) => !ownedIds.includes(item.id) && balance >= item.price,
  );
  const locked = PURCHASABLE_ITEMS.filter(
    (item) => !ownedIds.includes(item.id) && balance < item.price,
  );
  const owned = PURCHASABLE_ITEMS.filter((item) => ownedIds.includes(item.id));

  const renderItems = (items: AccessoryDefinition[], note: (item: AccessoryDefinition) => string) => (
    <div className="support-grid">
      {items.map((item) => (
        <article className="empty-state" key={item.id}>
          <p className="home-card-icon" aria-hidden="true">{item.icon}</p>
          <h3>{item.name}</h3>
          <p className="motion-note">
            {kindLabel(item)} · {item.price} points · {note(item)}
          </p>
        </article>
      ))}
    </div>
  );

  return (
    <section className="panel" aria-labelledby="catalogue-heading">
      <h2 id="catalogue-heading">
        Rewards catalogue{" "}
        <span className="status-chip status-chip--available">{balance} pts</span>
      </h2>
      <p>
        Buy in the <Link href="/lotus/pet">Pet Sanctuary</Link> — purchases
        spend earned points atomically on the server and can never be made
        with real money. There are no missed-day penalties here: locked
        rewards simply wait patiently until your balance grows.
      </p>

      <h3>Available rewards ({available.length})</h3>
      {available.length === 0 ? (
        <p className="motion-note">
          {owned.length === PURCHASABLE_ITEMS.length
            ? "You own everything in the catalogue — magnificent collection ♡"
            : "Nothing new is affordable yet — keep showing up for yourself in any small way and rewards will unlock here."}
        </p>
      ) : (
        renderItems(available, () => "affordable now ✓")
      )}

      <h3>Locked rewards ({locked.length})</h3>
      {locked.length === 0 ? (
        <p className="motion-note">Nothing locked — every reward is within reach.</p>
      ) : (
        renderItems(locked, (item) => `need ${item.price - balance} more`)
      )}

      <h3>Your collection ({owned.length})</h3>
      {owned.length === 0 ? (
        <p className="motion-note">
          No purchased items yet — they will appear here and in your Pet
          Sanctuary collection.
        </p>
      ) : (
        renderItems(owned, () => "owned ✓")
      )}
    </section>
  );
}

export default function RewardsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Milestone 7 · points &amp; rewards</p>
        <h1 id="page-title">Rewards ⭐</h1>
        <p className="lede">
          Your points balance, lifetime earnings, reward history, badges,
          and the sanctuary catalogue — earned by showing up for yourself,
          awarded only on the trusted backend. Internal currency: never
          bought, never transferred, never cashed out.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="points-loading-heading">
            <h2 id="points-loading-heading">Points &amp; Badges ⭐</h2>
            <p role="status" aria-live="polite">
              Loading your points…
            </p>
          </section>
        }
      >
        <PointsPanel />
      </Suspense>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="catalogue-loading-heading">
            <h2 id="catalogue-loading-heading">Rewards catalogue</h2>
            <p role="status" aria-live="polite">
              Loading available and locked rewards…
            </p>
          </section>
        }
      >
        <RewardsCatalogue />
      </Suspense>
    </>
  );
}
