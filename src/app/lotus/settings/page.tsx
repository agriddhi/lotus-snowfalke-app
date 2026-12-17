import type { User } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { AccountDataControls } from "@/components/account-data-controls";
import { LocalDataControls } from "@/components/local-data-controls";
import { ReminderSettings } from "@/components/reminder-settings";
import { ProfileForm, type ProfileFormValues } from "@/components/profile-form";
import { ErrorState } from "@/components/states";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { PRIVATE_PROFILE_DEFAULTS } from "@/lib/accounts/profile";
import {
  createOwnProfile,
  getOwnProfile,
  ProfileConflictError,
  ProfileNotFoundError,
  ProfileValidationError,
  updateOwnProfile,
} from "@/lib/accounts/profile-service";
import { createSupabaseProfileRepository } from "@/lib/accounts/supabase-profile-repository";
import { validateUsername } from "@/lib/accounts/username";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";
import { deleteOwnAccount, DeleteAccountAuthorizationError } from "@/lib/accounts/delete-account";
import { deleteAuthUserAsAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { listOwnCheckIns } from "@/lib/check-ins/check-in-service";
import { createSupabaseCheckInRepository } from "@/lib/check-ins/supabase-check-in-repository";
import { listOwnJournalEntries } from "@/lib/journal-entries/journal-service";
import { createSupabaseJournalRepository } from "@/lib/journal-entries/supabase-journal-repository";
import { listOwnHabits } from "@/lib/habits-cloud/habit-service";
import { createSupabaseHabitRepository } from "@/lib/habits-cloud/supabase-habit-repository";
import { getOwnPet, PetNotFoundError } from "@/lib/pets/pet-service";
import { createSupabasePetRepository } from "@/lib/pets/supabase-pet-repository";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { createSupabaseAccessoryRepository } from "@/lib/accessories/supabase-accessory-repository";

async function saveProfile(values: ProfileFormValues) {
  "use server";

  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured on this device.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Sign in required to save a profile.");
  }

  const repository = createSupabaseProfileRepository(supabase);
  const privacyUpdate = {
    journalPrivate: values.journalPrivate,
    checkInsPrivate: values.checkInsPrivate,
    healthDataOptIn: values.healthDataOptIn,
    sensitiveModulesEnabled: values.sensitiveModulesEnabled,
    remindersEnabled: values.remindersEnabled,
  };

  try {
    try {
      await getOwnProfile(user.id, repository);
      await updateOwnProfile(
        user.id,
        { username: values.username, ...privacyUpdate },
        repository,
      );
    } catch (error) {
      if (!(error instanceof ProfileNotFoundError)) {
        throw error;
      }

      await createOwnProfile(user.id, values.username, repository);

      const differsFromDefaults =
        privacyUpdate.journalPrivate !== PRIVATE_PROFILE_DEFAULTS.journalPrivate ||
        privacyUpdate.checkInsPrivate !==
          PRIVATE_PROFILE_DEFAULTS.checkInsPrivate ||
        privacyUpdate.healthDataOptIn !==
          PRIVATE_PROFILE_DEFAULTS.healthDataOptIn ||
        privacyUpdate.sensitiveModulesEnabled !==
          PRIVATE_PROFILE_DEFAULTS.sensitiveModulesEnabled ||
        privacyUpdate.remindersEnabled !==
          PRIVATE_PROFILE_DEFAULTS.remindersEnabled;

      if (differsFromDefaults) {
        await updateOwnProfile(user.id, privacyUpdate, repository);
      }
    }
  } catch (error) {
    if (
      error instanceof ProfileValidationError ||
      error instanceof ProfileConflictError
    ) {
      throw new Error(error.message);
    }

    throw new Error("Could not save profile. Try again later.");
  }

  revalidatePath("/lotus/settings");
  revalidatePath("/lotus");
}

/**
 * Export the verified caller's synced data as one JSON-ready object.
 * Discriminated return (no throws) so production server-action error
 * redaction cannot hide the reason; messages carry no data content.
 */
async function exportOwnDataAction() {
  "use server";
  const user = await getVerifiedUser();
  if (!user) {
    return { ok: false as const, message: "Sign in required to export account data." };
  }
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) {
    return { ok: false as const, message: "Account export is unavailable right now." };
  }
  try {
    const profileRepository = createSupabaseProfileRepository(supabase);
    let profile = null;
    try {
      profile = await getOwnProfile(user.id, profileRepository);
    } catch (error) {
      if (!(error instanceof ProfileNotFoundError)) throw error;
    }
    const checkIns = await listOwnCheckIns(
      user.id,
      createSupabaseCheckInRepository(supabase),
      366,
    );
    const journalEntries = await listOwnJournalEntries(
      user.id,
      createSupabaseJournalRepository(supabase),
      366,
    );
    const habits = await listOwnHabits(
      user.id,
      createSupabaseHabitRepository(supabase),
      366,
    );
    let pet = null;
    try {
      pet = await getOwnPet(user.id, createSupabasePetRepository(supabase));
    } catch (error) {
      if (!(error instanceof PetNotFoundError)) throw error;
    }
    const pointsRepository = createSupabasePointsRepository(supabase);
    const [balance, ledger, badges] = await Promise.all([
      pointsRepository.getBalanceOwn(user.id),
      pointsRepository.listOwn(user.id, 1000),
      pointsRepository.listBadgesOwn(user.id),
    ]);
    const accessories = await createSupabaseAccessoryRepository(supabase).listOwnedOwn(
      user.id,
    );
    return {
      ok: true as const,
      exportedAt: new Date().toISOString(),
      cloud: { profile, checkIns, journalEntries, habits, pet, points: { balance, ledger }, badges, accessories },
    };
  } catch {
    return {
      ok: false as const,
      message: "Could not export your account data right now. Nothing was changed.",
    };
  }
}

/**
 * Delete the verified caller's auth identity (cascades all rows).
 * Requires the server-only service-role key; without it, returns an
 * honest not-configured result. Identity comes from the verified
 * session only — never from client input.
 */
async function deleteOwnAccountAction() {
  "use server";
  const user = await getVerifiedUser();
  if (!user) {
    return { ok: false as const, message: "Sign in required to delete your account." };
  }
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false as const,
      message:
        "Account deletion isn't configured on this deployment yet (server key missing). You can export your data above; contact the app owner to delete your account.",
    };
  }
  try {
    await deleteOwnAccount(user.id, async (id) => {
      await deleteAuthUserAsAdmin(id);
    });
    return { ok: true as const };
  } catch (error) {
    if (error instanceof DeleteAccountAuthorizationError) {
      return { ok: false as const, message: "Sign in required to delete your account." };
    }
    return {
      ok: false as const,
      message: "Account deletion failed. Nothing was changed — try again.",
    };
  }
}

/**
 * Per-user account section. Reads the session cookie via the Supabase
 * server client, so it must live inside a Suspense boundary: with Cache
 * Components enabled, request-bound reads outside Suspense block
 * prerendering when env is configured (build-time regression covered by
 * building with `.env.local` present).
 */
async function AccountSection() {
  let accountSection: React.ReactNode;

  if (!isSupabaseConfigured()) {
    accountSection = (
      <>
        <h2 id="pending-heading">Account + privacy</h2>
        <p>
          Supabase profile storage is not configured on this device yet
          (`.env.local` is missing), so profile saving is unavailable. Local
          preference export/reset above still works and is not account data.
        </p>
      </>
    );
  } else {
    const supabase = await createSupabaseServerClient().catch(() => null);

    // getUser() errors when there is no session — that is the normal
    // signed-out state, not a service failure. Only verify with
    // getUser() when a session cookie exists.
    let user: User | null = null;
    let authUnavailable = !supabase;
    if (supabase) {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        const authResult = await supabase.auth.getUser();
        if (authResult.error) {
          authUnavailable = true;
        } else {
          user = authResult.data.user;
        }
      }
    }

    if (!supabase || authUnavailable) {
      accountSection = (
        <ErrorState
          title="Profile unavailable"
          description="The profile service could not be reached. No information was changed."
        />
      );
    } else if (!user) {
      accountSection = (
        <>
          <h2 id="pending-heading">Account + privacy</h2>
          <p>
            Sign-in is required before a profile can be loaded or saved.{" "}
            <Link href="/auth/login">Go to sign-in</Link>
          </p>
        </>
      );
    } else {
      const repository = createSupabaseProfileRepository(supabase);
      let existingProfile = null;

      let loadFailed = false;

      try {
        existingProfile = await getOwnProfile(user.id, repository);
      } catch (error) {
        if (!(error instanceof ProfileNotFoundError)) {
          loadFailed = true;
        }
      }

      // Prefill the create form from the username chosen at signup
      // (auth metadata) when no profile row exists yet.
      const metadataUsername =
        typeof user.user_metadata?.username === "string"
          ? user.user_metadata.username
          : null;
      const metadataValidation = metadataUsername
        ? validateUsername(metadataUsername)
        : null;
      const initialProfileValues = existingProfile
        ? {
            username: existingProfile.username,
            journalPrivate: existingProfile.journalPrivate,
            checkInsPrivate: existingProfile.checkInsPrivate,
            healthDataOptIn: existingProfile.healthDataOptIn,
            sensitiveModulesEnabled: existingProfile.sensitiveModulesEnabled,
            remindersEnabled: existingProfile.remindersEnabled,
          }
        : metadataValidation?.ok
          ? {
              username: metadataValidation.username,
              ...PRIVATE_PROFILE_DEFAULTS,
            }
          : undefined;

      accountSection = loadFailed ? (
        <ErrorState
          title="Profile unavailable"
          description="Your profile could not be loaded. No information was changed."
        />
      ) : (
        <>
          <h2 id="pending-heading">Profile</h2>
          <p className="motion-note">
            Signed in. Saving uses verified server-side ownership checks +
            database row-level security. No public sharing in this milestone.
          </p>
          <ProfileForm
            initialValues={initialProfileValues}
            onSave={saveProfile}
            submitLabel={existingProfile ? "Save profile" : "Create profile"}
          />
          <SignOutButton />
          <AccountDataControls
            onExportCloud={exportOwnDataAction}
            onDeleteAccount={deleteOwnAccountAction}
            deleteConfigured={isSupabaseAdminConfigured()}
          />
        </>
      );
    }
  }

  return <>{accountSection}</>;
}

export default function SettingsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 2 · local</p>
        <h1 id="page-title">Settings</h1>
        <p className="lede">
          Appearance, locally-saved reminder preferences, and local
          preference export/reset work on this device. Your private profile
          and privacy choices below save to your account when signed in.
        </p>
      </section>

      <section className="panel" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Appearance</h2>
        <ThemeToggle />
      </section>

      <LocalDataControls />

      <ReminderSettings />

      <section className="empty-state" aria-labelledby="pending-heading">
        <Suspense
          fallback={
            <>
              <h2 id="pending-heading">Account + privacy</h2>
              <p role="status" aria-live="polite">
                Loading your account section…
              </p>
            </>
          }
        >
          <AccountSection />
        </Suspense>
      </section>
    </>
  );
}