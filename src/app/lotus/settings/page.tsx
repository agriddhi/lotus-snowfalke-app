import { revalidatePath } from "next/cache";
import Link from "next/link";
import { LocalDataControls } from "@/components/local-data-controls";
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
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

export default async function SettingsPage() {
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
    const authResult = supabase
      ? await supabase.auth.getUser()
      : { data: { user: null }, error: new Error("unavailable") };
    const user = authResult.data.user;

    if (!supabase || authResult.error) {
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
            initialValues={
              existingProfile
                ? {
                    username: existingProfile.username,
                    journalPrivate: existingProfile.journalPrivate,
                    checkInsPrivate: existingProfile.checkInsPrivate,
                    healthDataOptIn: existingProfile.healthDataOptIn,
                    sensitiveModulesEnabled:
                      existingProfile.sensitiveModulesEnabled,
                    remindersEnabled: existingProfile.remindersEnabled,
                  }
                : undefined
            }
            onSave={saveProfile}
            submitLabel={existingProfile ? "Save profile" : "Create profile"}
          />
          <SignOutButton />
        </>
      );
    }
  }

  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 2 · local</p>
        <h1 id="page-title">Settings</h1>
        <p className="lede">
          Appearance + local preference export/reset work on this device. Other
          account, privacy, and module settings are not implemented.
        </p>
      </section>

      <section className="panel" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Appearance</h2>
        <ThemeToggle />
      </section>

      <LocalDataControls />

      <section className="empty-state" aria-labelledby="pending-heading">
        {accountSection}
      </section>
    </>
  );
}