import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { PetCompanion } from "@/components/pet-companion";
import type { PetState } from "@/lib/pet";
import {
  PetAuthorizationError,
  PetNotFoundError,
  PetValidationError,
  createOwnPet,
  deleteOwnPet,
  feedOwnPet,
  getOwnPet,
  interactOwnPet,
  renameOwnPet,
  updateOwnPetCustomization,
  type PetCustomization,
  type SavedPet,
} from "@/lib/pets/pet-service";
import { createSupabasePetRepository } from "@/lib/pets/supabase-pet-repository";
import {
  AccessoryAuthorizationError,
  AccessoryValidationError,
  InsufficientPointsError,
  getOwnAccessories,
  purchaseOwnAccessory,
} from "@/lib/accessories/accessory-service";
import { createSupabaseAccessoryRepository } from "@/lib/accessories/supabase-accessory-repository";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { tryAwardPoints } from "@/lib/points/award-for-user";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toLocalPet(saved: SavedPet): PetState {
  return {
    name: saved.name,
    petsGiven: saved.petsGiven,
    treatsGiven: saved.treatsGiven,
    lastInteractDate: saved.lastInteractDate,
    outfitId: saved.outfitId,
    backgroundId: saved.backgroundId,
    decorationId: saved.decorationId,
    roomObjectId: saved.roomObjectId,
  };
}

async function petRepositoryForUser() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  return supabase ? createSupabasePetRepository(supabase) : null;
}

function revalidatePet() {
  revalidatePath("/lotus/pet");
  revalidatePath("/lotus/progress");
}

async function createPetInAccount(pet: PetState) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet to your account.");
  const repository = await petRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await createOwnPet(
      user.id,
      {
        name: pet.name,
        petsGiven: pet.petsGiven,
        treatsGiven: pet.treatsGiven,
        lastInteractDate: pet.lastInteractDate,
        outfitId: pet.outfitId,
        backgroundId: pet.backgroundId,
        decorationId: pet.decorationId,
        roomObjectId: pet.roomObjectId,
      },
      repository,
    );
    revalidatePet();
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetValidationError) throw new Error(error.message);
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet to your account.");
    }
    throw new Error("Could not sync your pet to your account. Try again.");
  }
}

async function renamePetInAccount(name: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet to your account.");
  const repository = await petRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await renameOwnPet(user.id, name, repository);
    revalidatePet();
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetValidationError) throw new Error(error.message);
    if (error instanceof PetNotFoundError) {
      throw new Error("Your pet is not in your account yet. Interact or feed to create it there.");
    }
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet to your account.");
    }
    throw new Error("Could not sync your pet to your account. Try again.");
  }
}

async function updateCustomizationInAccount(customization: PetCustomization) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your sanctuary customization.");
  const repository = await petRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await updateOwnPetCustomization(user.id, customization, repository);
    revalidatePet();
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetValidationError) throw new Error(error.message);
    if (error instanceof PetNotFoundError) {
      throw new Error("Your pet is not in your account yet. Interact or feed to create it there.");
    }
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your sanctuary customization.");
    }
    throw new Error("Could not sync your customization to your account. Try again.");
  }
}

async function interactPetInAccount(date: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet to your account.");
  const repository = await petRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await interactOwnPet(user.id, date, repository);
    await tryAwardPoints(user.id, {
      reason: "pet_interaction",
      referenceDate: date,
      idempotencyKey: `pet:${date}`,
    });
    revalidatePet();
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetValidationError) throw new Error(error.message);
    if (error instanceof PetNotFoundError) {
      throw new Error("Your pet is not in your account yet. Interact or feed to create it there.");
    }
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet to your account.");
    }
    throw new Error("Could not sync your pet to your account. Try again.");
  }
}

async function feedPetInAccount(date: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet to your account.");
  const repository = await petRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await feedOwnPet(user.id, repository);
    await tryAwardPoints(user.id, {
      reason: "pet_treat",
      referenceDate: date,
      idempotencyKey: `treat:${date}`,
    });
    revalidatePet();
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetNotFoundError) {
      throw new Error("Your pet is not in your account yet. Interact or feed to create it there.");
    }
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet to your account.");
    }
    throw new Error("Could not sync your pet to your account. Try again.");
  }
}

async function deletePetFromAccount() {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to delete the synced pet.");
  const repository = await petRepositoryForUser();
  if (!repository) throw new Error("Account sync is unavailable right now.");
  try {
    await deleteOwnPet(user.id, repository);
  } catch (error) {
    if (error instanceof PetNotFoundError) return;
    throw new Error("Could not delete the synced pet. Try again.");
  }
  revalidatePet();
}

async function purchaseAccessoryInAccount(accessoryId: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) return { ok: false as const, message: "Sign in required to buy accessories." };
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) return { ok: false as const, message: "Accessory shop is unavailable right now." };
  try {
    const result = await purchaseOwnAccessory(
      user.id,
      accessoryId,
      createSupabaseAccessoryRepository(supabase),
    );
    revalidatePath("/lotus/pet");
    revalidatePath("/lotus/progress");
    return { ok: true as const, ...result };
  } catch (error) {
    if (error instanceof InsufficientPointsError) {
      return { ok: false as const, message: error.message };
    }
    if (error instanceof AccessoryValidationError) {
      return { ok: false as const, message: "Unknown accessory." };
    }
    if (error instanceof AccessoryAuthorizationError) {
      return { ok: false as const, message: "Sign in required to buy accessories." };
    }
    return { ok: false as const, message: "Could not complete this purchase. Try again." };
  }
}

function SyncNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="panel motion-note" role="status">
      {children}
    </p>
  );
}

async function PetAccountSection() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <SyncNotice>
          Cloud sync is not configured on this device yet, so your pet lives
          only in this browser on this device.
        </SyncNotice>
        <PetCompanion />
      </>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <>
        <SyncNotice>
          You&apos;re signed out — your pet lives only on this device.{" "}
          <Link href="/auth/login">Sign in</Link> to also sync your pet
          privately to your account.
        </SyncNotice>
        <PetCompanion />
      </>
    );
  }

  const repository = await petRepositoryForUser().catch(() => null);
  if (!repository) {
    return (
      <>
        <SyncNotice>
          Account sync is unavailable right now — your pet still works on
          this device below. Nothing is shared.
        </SyncNotice>
        <PetCompanion />
      </>
    );
  }

  let syncedPet: PetState | null = null;
  let syncedPetCreatedAt: string | null = null;
  try {
    const savedPet = await getOwnPet(user.id, repository);
    syncedPet = toLocalPet(savedPet);
    syncedPetCreatedAt = savedPet.createdAt;
  } catch (error) {
    if (!(error instanceof PetNotFoundError)) {
      return (
        <>
          <SyncNotice>
            Your synced pet could not be loaded right now — your pet below
            still works on this device. Nothing was changed in your account.
          </SyncNotice>
          <PetCompanion />
        </>
      );
    }
    // NotFound: signed in but no cloud pet yet — local pet syncs on first
    // welcome/interact/feed via the create action.
  }

  let shopOwnedIds: string[] = [];
  let shopOwnedItems: Array<{ id: string; purchasedAt: string }> = [];
  let shopBalance: number | null = null;
  let shopUnavailable = false;
  try {
    const supabaseClient = await createSupabaseServerClient();
    const accessoryRepository = createSupabaseAccessoryRepository(supabaseClient);
    const statuses = await getOwnAccessories(user.id, accessoryRepository);
    shopOwnedIds = statuses.filter((status) => status.owned).map((status) => status.id);
    shopOwnedItems = statuses
      .filter((status) => status.owned && status.purchasedAt)
      .map((status) => ({ id: status.id, purchasedAt: status.purchasedAt as string }));
    shopBalance = await createSupabasePointsRepository(supabaseClient).getBalanceOwn(user.id);
  } catch {
    shopUnavailable = true;
  }

  return (
    <>
      <SyncNotice>
        Signed in as {user.email ?? "your account"} — your pet saves on this
        device and syncs privately to your account (owner-only security).
      </SyncNotice>
      <PetCompanion
        syncedPet={syncedPet}
        onSyncCreate={createPetInAccount}
        onSyncRename={renamePetInAccount}
        onSyncInteract={interactPetInAccount}
        onSyncFeed={feedPetInAccount}
        onSyncDelete={deletePetFromAccount}
        onSyncCustomization={updateCustomizationInAccount}
        syncedPetCreatedAt={syncedPetCreatedAt}
        ownedItems={shopOwnedItems}
        syncLabel="Synced privately to your account when you interact, feed, rename, or customize."
        ownedIds={shopOwnedIds}
        balance={shopBalance}
        shopUnavailable={shopUnavailable}
        onPurchase={shopUnavailable ? undefined : purchaseAccessoryInAccount}
      />
    </>
  );
}

export default function PetPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Milestone 7 · pet sanctuary</p>
        <h1 id="page-title">Pet Sanctuary 🐾</h1>
        <p className="lede">
          A dedicated little room for your pixel cat — wander, blink, jump,
          nap, or say hello. Customize outfits, backgrounds, and
          decorations with earned points; your pet is here to celebrate
          small steps with you, never to guilt-trip missed days.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="pet-loading-heading">
            <h2 id="pet-loading-heading">Pet Companion</h2>
            <p role="status" aria-live="polite">
              Loading your pet…
            </p>
          </section>
        }
      >
        <PetAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="pet-next-heading">
        <h2 id="pet-next-heading">Private by default</h2>
        <p>
          Your pet always lives on this device first. When you&apos;re
          signed in, name/pets/treats also sync privately to your Supabase
          account with owner-only row-level security (counters increment
          atomically in the database). When signed out (or sync is
          unavailable), your pet stays only in this browser. You earn
          points for pet moments while signed in (see Progress) and can
          spend them on accessories in the shop above — atomic and
          server-checked; nothing here can be bought with real money,
          ever. Sanctuary selections sync only after the server confirms
          you own the item. The large pixel cat (asset A-011) and the
          earlier smooth prototype (A-007, still used small on Home) are
          original artwork pending your review.
        </p>
      </section>
    </>
  );
}
