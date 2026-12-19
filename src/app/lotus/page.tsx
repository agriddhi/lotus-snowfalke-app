import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import { HomeDashboard } from "@/components/home-dashboard";
import type { DailyCheckIn } from "@/lib/check-in";
import {
  CheckInAuthorizationError,
  CheckInValidationError,
  listOwnCheckIns,
  saveOwnCheckIn,
} from "@/lib/check-ins/check-in-service";
import { createSupabaseCheckInRepository } from "@/lib/check-ins/supabase-check-in-repository";
import type { Habit } from "@/lib/habits";
import {
  HabitAuthorizationError,
  HabitNotFoundError,
  HabitValidationError,
  listOwnHabits,
  setOwnHabitCompletion,
  type SavedHabit,
} from "@/lib/habits-cloud/habit-service";
import { createSupabaseHabitRepository } from "@/lib/habits-cloud/supabase-habit-repository";
import {
  getOwnAccessories,
} from "@/lib/accessories/accessory-service";
import { createSupabaseAccessoryRepository } from "@/lib/accessories/supabase-accessory-repository";
import {
  PetAuthorizationError,
  PetNotFoundError,
  PetValidationError,
  createOwnPet,
  feedOwnPet,
  getOwnPet,
  interactOwnPet,
  type SavedPet,
} from "@/lib/pets/pet-service";
import { createSupabasePetRepository } from "@/lib/pets/supabase-pet-repository";
import type { PetState } from "@/lib/pet";
import { tryAwardPoints } from "@/lib/points/award-for-user";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

function toLocalHabit(saved: SavedHabit): Habit {
  return {
    id: saved.id,
    name: saved.name,
    category: saved.category,
    frequency: saved.frequency,
    scheduledDays: saved.scheduledDays,
    reminderTime: saved.reminderTime,
    createdAt: saved.createdAt,
    completions: saved.completions,
  };
}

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

async function saveCheckInFromHome(entry: DailyCheckIn) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this check-in.");
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) throw new Error("Account sync is unavailable right now.");
  try {
    await saveOwnCheckIn(user.id, entry, createSupabaseCheckInRepository(supabase));
    await tryAwardPoints(user.id, {
      reason: "daily_checkin",
      referenceDate: entry.date,
      idempotencyKey: `checkin:${entry.date}`,
    });
  } catch (error) {
    if (error instanceof CheckInValidationError) throw new Error(error.message);
    if (error instanceof CheckInAuthorizationError) {
      throw new Error("Sign in required to sync this check-in.");
    }
    throw new Error("Could not sync this check-in. Try again.");
  }
  revalidatePath("/lotus");
  revalidatePath("/lotus/check-in");
  revalidatePath("/lotus/progress");
}

async function setHabitCompletionFromHome(
  id: string,
  date: string,
  completed: boolean,
) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync this habit.");
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await setOwnHabitCompletion(
      user.id,
      id,
      date,
      completed,
      createSupabaseHabitRepository(supabase),
    );
    if (completed) {
      await tryAwardPoints(user.id, {
        reason: "habit_completion",
        referenceDate: date,
        idempotencyKey: `habit:${id}:${date}`,
      });
    }
    revalidatePath("/lotus");
    revalidatePath("/lotus/habits");
    revalidatePath("/lotus/progress");
    return toLocalHabit(saved);
  } catch (error) {
    if (error instanceof HabitValidationError) throw new Error(error.message);
    if (error instanceof HabitNotFoundError) {
      throw new Error("This habit is no longer in your account.");
    }
    if (error instanceof HabitAuthorizationError) {
      throw new Error("Sign in required to sync this habit.");
    }
    throw new Error("Could not sync this habit. Try again.");
  }
}

async function createPetFromHome(pet: PetState) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet.");
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await createOwnPet(
      user.id,
      {
        name: pet.name,
        petsGiven: pet.petsGiven,
        treatsGiven: pet.treatsGiven,
        lastInteractDate: pet.lastInteractDate,
      },
      createSupabasePetRepository(supabase),
    );
    revalidatePath("/lotus");
    revalidatePath("/lotus/pet");
    revalidatePath("/lotus/progress");
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetValidationError) throw new Error(error.message);
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet.");
    }
    throw new Error("Could not sync your pet. Try again.");
  }
}

async function interactPetFromHome(date: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet.");
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await interactOwnPet(
      user.id,
      date,
      createSupabasePetRepository(supabase),
    );
    await tryAwardPoints(user.id, {
      reason: "pet_interaction",
      referenceDate: date,
      idempotencyKey: `pet:${date}`,
    });
    revalidatePath("/lotus");
    revalidatePath("/lotus/pet");
    revalidatePath("/lotus/progress");
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetValidationError) throw new Error(error.message);
    if (error instanceof PetNotFoundError) {
      throw new Error("Your pet is not in your account yet.");
    }
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet.");
    }
    throw new Error("Could not sync your pet. Try again.");
  }
}

async function feedPetFromHome(date: string) {
  "use server";
  const user = await getVerifiedUser();
  if (!user) throw new Error("Sign in required to sync your pet.");
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) throw new Error("Account sync is unavailable right now.");
  try {
    const saved = await feedOwnPet(user.id, createSupabasePetRepository(supabase));
    await tryAwardPoints(user.id, {
      reason: "pet_treat",
      referenceDate: date,
      idempotencyKey: `treat:${date}`,
    });
    revalidatePath("/lotus");
    revalidatePath("/lotus/pet");
    revalidatePath("/lotus/progress");
    return toLocalPet(saved);
  } catch (error) {
    if (error instanceof PetNotFoundError) {
      throw new Error("Your pet is not in your account yet.");
    }
    if (error instanceof PetAuthorizationError) {
      throw new Error("Sign in required to sync your pet.");
    }
    throw new Error("Could not sync your pet. Try again.");
  }
}

/**
 * Home Sanctuary loader: signed-in cloud copies (check-ins, habits,
 * pet, accessories, balance) merge over the device stores in the
 * client dashboard; signed-out/unavailable stays device-only.
 */
async function HomeDashboardLoader() {
  if (!isSupabaseConfigured()) return <HomeDashboard />;
  const user = await getVerifiedUser().catch(() => null);
  if (!user) return <HomeDashboard />;
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) return <HomeDashboard />;

  let syncedCheckIns: DailyCheckIn[] = [];
  let syncedHabits: Habit[] = [];
  let syncedPet: PetState | null = null;
  let ownedIds: string[] = [];
  let balance: number | null = null;
  try {
    const rows = await listOwnCheckIns(
      user.id,
      createSupabaseCheckInRepository(supabase),
      366,
    );
    syncedCheckIns = rows.map((row) => ({
      date: row.date,
      mood: row.mood,
      energy: row.energy,
      kindStep: row.kindStep,
      note: row.note,
    }));
  } catch {
    /* local dashboard still works */
  }
  try {
    const rows = await listOwnHabits(
      user.id,
      createSupabaseHabitRepository(supabase),
      366,
    );
    syncedHabits = rows.map(toLocalHabit);
  } catch {
    /* local dashboard still works */
  }
  try {
    syncedPet = toLocalPet(
      await getOwnPet(user.id, createSupabasePetRepository(supabase)),
    );
  } catch (error) {
    if (!(error instanceof PetNotFoundError)) {
      /* local pet still works */
    }
  }
  try {
    const statuses = await getOwnAccessories(
      user.id,
      createSupabaseAccessoryRepository(supabase),
    );
    ownedIds = statuses.filter((s) => s.owned).map((s) => s.id);
  } catch {
    /* accessories are enhancement only here */
  }
  try {
    balance = await createSupabasePointsRepository(supabase).getBalanceOwn(user.id);
  } catch {
    balance = null;
  }

  return (
    <HomeDashboard
      syncedCheckIns={syncedCheckIns}
      syncedHabits={syncedHabits}
      syncedPet={syncedPet}
      ownedIds={ownedIds}
      balance={balance}
      onSyncSaveCheckIn={saveCheckInFromHome}
      onSyncSetCompletion={setHabitCompletionFromHome}
      onSyncCreatePet={createPetFromHome}
      onSyncInteract={interactPetFromHome}
      onSyncFeed={feedPetFromHome}
    />
  );
}

export default function LotusHomePage() {
  return (
    <>
      <section className="hero-panel" aria-labelledby="page-title">
        <p className="eyebrow">Lotus sanctuary</p>
        <h1 id="page-title">Your sanctuary</h1>
        <p className="lede">
          Today, gently — check in, tick a habit, say hi to your pet. Every
          number below is your real activity from this device (and your
          account when signed in), never invented.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="home-loading-heading">
            <h2 id="home-loading-heading">Your sanctuary</h2>
            <p role="status" aria-live="polite">
              Loading your day…
            </p>
          </section>
        }
      >
        <HomeDashboardLoader />
      </Suspense>
    </>
  );
}
