"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ACCESSORIES,
  BACKGROUND_ITEMS,
  DECORATION_ITEMS,
  OUTFIT_ITEMS,
  ROOM_OBJECT_ITEMS,
  accessoryById,
  itemIsUnlocked,
  type AccessoryDefinition,
} from "@/lib/accessories/accessories";
import { CHECK_IN_STORAGE_KEY, checkInDateKey, parseCheckIns } from "@/lib/check-in";
import {
  HABITS_STORAGE_KEY,
  isCompletedOn,
  parseHabits,
} from "@/lib/habits";
import {
  JOURNAL_STORAGE_KEY,
  parseJournalEntries,
} from "@/lib/journal";
import {
  EMPTY_PET,
  PET_ANIMATIONS,
  PET_STORAGE_KEY,
  createPet,
  parsePet,
  petAnimationLabel,
  petMoodLabel,
  recordFeed,
  recordInteract,
  renamePet,
  serializePet,
  validatePetName,
  type PetAnimation,
  type PetState,
} from "@/lib/pet";
import { Modal } from "@/components/ui";
import { PixelCat } from "@/components/pixel-cat";

type PetCustomization = {
  outfitId: string;
  backgroundId: string;
  decorationId: string;
  roomObjectId: string;
};

/**
 * Pet Sanctuary (Milestone 7) — local-first with optional account sync.
 * The cat lives inside the sanctuary scene (never a floating overlay):
 * large original pixel art, mood + current animation shown, click/tap
 * or Interact to play. Customization (outfits, backgrounds,
 * decorations, room objects, accessories) unlocks with earned points
 * via the atomic server spend RPC; selections sync after ownership is
 * server-checked. The pet never punishes missed days — there is no
 * sad/lonely/hungry state anywhere in this component.
 */
function countTodayActivity(todayKey: string): number {
  let count = 0;
  try {
    const checkIns = parseCheckIns(window.localStorage.getItem(CHECK_IN_STORAGE_KEY));
    if (checkIns[todayKey]) count += 1;
  } catch {
    /* ignore unreadable storage */
  }
  try {
    const habits = parseHabits(window.localStorage.getItem(HABITS_STORAGE_KEY));
    count += habits.filter((habit) => isCompletedOn(habit, todayKey)).length;
  } catch {
    /* ignore unreadable storage */
  }
  try {
    const entries = parseJournalEntries(window.localStorage.getItem(JOURNAL_STORAGE_KEY));
    count += entries.filter(
      (entry) => checkInDateKey(new Date(entry.updatedAt)) === todayKey,
    ).length;
  } catch {
    /* ignore unreadable storage */
  }
  return count;
}

const BACKGROUND_EMOJI: Record<string, string> = {
  meadow: "🌸 🌿 🦋",
  "cozy-room": "🛋️ 📖 🧺",
  "sunset-garden": "🌇 🌻 🐝",
  "rainy-window": "🌧️ 🪟 💧",
  "starry-night": "🌌 ⭐ 🌙",
};

const DECORATION_EMOJI: Record<string, string> = {
  "flower-garland": "🌺 🌸 🌺 🌸 🌺",
  bunting: "🎏 🎐 🎏 🎐 🎏",
  "star-lights": "⭐ ✨ ⭐ ✨ ⭐",
};

type PetCompanionProps = {
  /** Cloud pet (signed-in server load); wins over the local cache when present. */
  syncedPet?: PetState | null;
  syncedPetCreatedAt?: string | null;
  /** When present, actions also sync privately to the signed-in account. */
  onSyncCreate?: (pet: PetState) => Promise<PetState>;
  onSyncRename?: (name: string) => Promise<PetState>;
  onSyncInteract?: (date: string) => Promise<PetState>;
  onSyncFeed?: (date: string) => Promise<PetState>;
  onSyncDelete?: () => Promise<void>;
  onSyncCustomization?: (customization: PetCustomization) => Promise<PetState>;
  syncLabel?: string;
  /** Shop (signed-in server data; owned accessories are worn). */
  ownedIds?: string[];
  ownedItems?: Array<{ id: string; purchasedAt: string }>;
  balance?: number | null;
  shopUnavailable?: boolean;
  onPurchase?: (
    accessoryId: string,
  ) => Promise<
    | {
        ok: true;
        purchased: boolean;
        alreadyOwned: boolean;
        amount: number;
        balance: number;
        ownedIds: string[];
      }
    | { ok: false; message: string }
  >;
};

function pickCustomization(pet: PetState): PetCustomization {
  return {
    outfitId: pet.outfitId,
    backgroundId: pet.backgroundId,
    decorationId: pet.decorationId,
    roomObjectId: pet.roomObjectId,
  };
}

export function PetCompanion({
  syncedPet = null,
  syncedPetCreatedAt = null,
  onSyncCreate,
  onSyncRename,
  onSyncInteract,
  onSyncFeed,
  onSyncDelete,
  onSyncCustomization,
  syncLabel,
  ownedIds: initialOwnedIds = [],
  ownedItems = [],
  balance: initialBalance = null,
  shopUnavailable = false,
  onPurchase,
}: PetCompanionProps = {}) {
  const [pet, setPet] = useState<PetState>({ ...EMPTY_PET });
  const [synced, setSynced] = useState(syncedPet !== null);
  const [loaded, setLoaded] = useState(false);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [activityToday, setActivityToday] = useState(0);
  const [animation, setAnimation] = useState<PetAnimation>("idle");
  const [nameDraft, setNameDraft] = useState("");
  const [newNameDraft, setNewNameDraft] = useState("");
  const [heartBurst, setHeartBurst] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [ownedIds, setOwnedIds] = useState<string[]>(initialOwnedIds);
  const [balance, setBalance] = useState<number | null>(initialBalance);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [shopError, setShopError] = useState<string | null>(null);
  const [shopStatus, setShopStatus] = useState<string | null>(null);
  const animationTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const key = checkInDateKey();
      setTodayKey(key);
      try {
        if (syncedPet) {
          // Cloud copy wins over the local cache when signed in.
          setPet(syncedPet);
          setSynced(true);
          setNameDraft(syncedPet.name);
          try {
            window.localStorage.setItem(PET_STORAGE_KEY, serializePet(syncedPet));
          } catch {
            /* cache write is best-effort */
          }
        } else {
          const stored = parsePet(window.localStorage.getItem(PET_STORAGE_KEY));
          setPet(stored);
          setNameDraft(stored.name);
        }
      } catch {
        setPet({ ...EMPTY_PET });
      }
      setActivityToday(countTodayActivity(key));
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount; syncedPet is the initial server-passed cloud snapshot
  }, []);

  useEffect(() => {
    return () => {
      if (animationTimer.current !== null) window.clearTimeout(animationTimer.current);
    };
  }, []);

  function persist(next: PetState) {
    setPet(next);
    try {
      window.localStorage.setItem(PET_STORAGE_KEY, serializePet(next));
    } catch {
      setError("Could not save on this device (storage unavailable).");
    }
  }

  function applySynced(saved: PetState) {
    setSynced(true);
    persist(saved);
    setNameDraft(saved.name);
  }

  function syncFailure() {
    setError(
      "Saved on this device, but account sync failed. Check your connection and try again.",
    );
    setStatus(null);
  }

  function triggerTransient(next: PetAnimation, ms = 1200) {
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current);
    setAnimation(next);
    animationTimer.current = window.setTimeout(() => setAnimation("idle"), ms);
  }

  function pickAnimation(next: PetAnimation) {
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current);
    if (next === "blink") {
      triggerTransient("blink", 700);
    } else if (next === "jump") {
      triggerTransient("jump", 1100);
    } else if (next === "happy") {
      triggerTransient("happy", 1400);
    } else {
      setAnimation(next);
    }
  }

  async function handleWelcome(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePetName(newNameDraft);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    const created = createPet(newNameDraft);
    persist(created);
    setNameDraft(created.name);
    setNewNameDraft("");
    if (onSyncCreate) {
      try {
        const saved = await onSyncCreate(created);
        applySynced(saved);
        setError(null);
        setStatus(`${saved.name} is here ♡ Synced to your account.`);
      } catch {
        syncFailure();
      }
      return;
    }
    setError(null);
    setStatus(`${created.name} is here ♡ Say hello below.`);
  }

  async function handleInteract() {
    if (!todayKey) return;
    const localNext = recordInteract(pet, todayKey);
    persist(localNext);
    setHeartBurst((value) => value + 1);
    triggerTransient("interaction", 1200);
    setStatus(null);
    try {
      if (synced && onSyncInteract) {
        applySynced(await onSyncInteract(todayKey));
      } else if (onSyncCreate) {
        // First sync for a device-only pet: create with current counters.
        applySynced(await onSyncCreate(localNext));
      }
      setError(null);
    } catch {
      syncFailure();
    }
  }

  async function handleFeed() {
    persist(recordFeed(pet));
    setHeartBurst((value) => value + 1);
    triggerTransient("happy", 1200);
    setStatus(`${pet.name} enjoyed that treat ♡`);
    try {
      if (synced && onSyncFeed && todayKey) {
        applySynced(await onSyncFeed(todayKey));
      } else if (onSyncCreate) {
        applySynced(await onSyncCreate(recordFeed(pet)));
      }
      setError(null);
    } catch {
      syncFailure();
    }
  }

  async function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePetName(nameDraft);
    if (problem) {
      setError(problem);
      return;
    }
    persist(renamePet(pet, nameDraft));
    if (synced && onSyncRename) {
      try {
        applySynced(await onSyncRename(nameDraft.trim()));
        setError(null);
        setStatus("Name updated on this device and synced ♡");
      } catch {
        syncFailure();
      }
      return;
    }
    setError(null);
    setStatus("Name updated on this device ♡");
  }

  async function handleReset() {
    const wasSynced = synced;
    try {
      window.localStorage.removeItem(PET_STORAGE_KEY);
    } catch {
      /* storage unavailable — state reset below still applies this session */
    }
    setPet({ ...EMPTY_PET });
    setSynced(false);
    setAnimation("idle");
    setNameDraft("");
    setNewNameDraft("");
    setConfirmReset(false);
    if (wasSynced && onSyncDelete) {
      try {
        await onSyncDelete();
        setError(null);
        setStatus("Pet reset on this device and from your account.");
      } catch {
        setError(
          "Reset on this device, but account delete failed. Sign in and try resetting again.",
        );
        setStatus(null);
      }
      return;
    }
    setError(null);
    setStatus("Pet reset on this device. You can welcome a new pet anytime.");
  }

  async function applyCustomization(patch: Partial<PetCustomization>, successText: string) {
    const next: PetState = { ...pet, ...patch };
    persist(next);
    if (synced && onSyncCustomization) {
      try {
        applySynced(await onSyncCustomization(pickCustomization(next)));
        setError(null);
        setStatus(`${successText} Synced to your account ♡`);
        return true;
      } catch {
        syncFailure();
        return false;
      }
    }
    if (!synced && onSyncCreate) {
      try {
        applySynced(await onSyncCreate(next));
        setError(null);
        setStatus(`${successText} Synced to your account ♡`);
        return true;
      } catch {
        syncFailure();
        return false;
      }
    }
    setError(null);
    setStatus(`${successText} Saved on this device ♡`);
    return true;
  }

  function slotPatchForItem(definition: AccessoryDefinition): Partial<PetCustomization> | null {
    if (OUTFIT_ITEMS.some((item) => item.id === definition.id)) {
      return { outfitId: definition.id };
    }
    if (BACKGROUND_ITEMS.some((item) => item.id === definition.id)) {
      return { backgroundId: definition.id };
    }
    if (DECORATION_ITEMS.some((item) => item.id === definition.id)) {
      return { decorationId: definition.id };
    }
    if (ROOM_OBJECT_ITEMS.some((item) => item.id === definition.id)) {
      return { roomObjectId: definition.id };
    }
    return null;
  }

  async function handlePurchase(accessoryId: string) {
    if (!onPurchase || purchasingId) return;
    setPurchasingId(accessoryId);
    setShopError(null);
    setShopStatus(null);
    try {
      const result = await onPurchase(accessoryId);
      if (!result.ok) {
        setShopError(result.message);
        return;
      }
      setOwnedIds(result.ownedIds);
      setBalance(result.balance);
      const item = accessoryById(accessoryId);
      setShopStatus(
        result.alreadyOwned
          ? `${item?.name ?? "Item"} was already yours — looking great ♡`
          : `${item?.name ?? "Item"} purchased ♡ -${result.amount} points`,
      );
      // Auto-wear freshly bought sanctuary items (accessories wear automatically).
      const patch = item ? slotPatchForItem(item) : null;
      if (patch && !result.alreadyOwned) {
        await applyCustomization(patch, `${item?.name} is now in place ♡`);
      }
    } catch {
      setShopError("Could not complete this purchase. Try again in a moment.");
    } finally {
      setPurchasingId(null);
    }
  }

  if (!loaded) {
    return (
      <section className="panel" aria-labelledby="pet-heading">
        <h2 id="pet-heading">Pet Sanctuary</h2>
        <p role="status" aria-live="polite">
          Loading your pet…
        </p>
      </section>
    );
  }

  if (!pet.name) {
    return (
      <section className="panel" aria-labelledby="pet-heading">
        <h2 id="pet-heading">Welcome your pet 🐾</h2>
        {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
        <div className="sanctuary-scene sanctuary-bg--meadow">
          <PixelCat animation="idle" />
        </div>
        <p>
          One gentle companion lives here. Name yours to begin — interacting
          and feeding only ever add kindness, and your pet never gets sad or
          upset if you take a break.
        </p>
        <form className="profile-form" onSubmit={handleWelcome} noValidate>
          <div className="profile-form-field">
            <label htmlFor="pet-new-name">Your pet&apos;s name</label>
            <input
              id="pet-new-name"
              type="text"
              value={newNameDraft}
              maxLength={30}
              onChange={(event) => setNewNameDraft(event.target.value)}
              placeholder="e.g. Mochi"
            />
          </div>
          {error ? (
            <p className="error-message" role="alert">
              {error}
            </p>
          ) : null}
          {status ? (
            <p className="success-message" role="status">
              {status}
            </p>
          ) : null}
          <div className="inline-actions">
            <button type="submit">Welcome my pet ♡</button>
          </div>
        </form>
      </section>
    );
  }

  const mood = petMoodLabel(pet, todayKey, activityToday);
  const currentCustomization = pickCustomization(pet);
  const purchasedAtById = new Map(ownedItems.map((item) => [item.id, item.purchasedAt]));
  const collectedItems = ownedIds
    .map((id) => accessoryById(id))
    .filter((item): item is AccessoryDefinition => item !== null);

  function renderItemCard(
    item: AccessoryDefinition,
    selectedId: string | null,
    slot: keyof PetCustomization | null,
  ) {
    const owned = itemIsUnlocked(item, ownedIds);
    const affordable = balance !== null && balance >= item.price;
    const selected = selectedId === item.id;
    return (
      <article className="empty-state" key={`${item.kind}-${item.id}`}>
        <p className="home-card-icon" aria-hidden="true">
          {item.icon}
        </p>
        <h3>{item.name}</h3>
        <p>{item.price === 0 ? "Free ♡" : `${item.price} points`}</p>
        {selected ? (
          <span className="status-chip status-chip--available">In place ✓</span>
        ) : owned && slot ? (
          <button
            type="button"
            onClick={() =>
              void applyCustomization(
                { [slot]: item.id } as Partial<PetCustomization>,
                `${item.name} selected ♡`,
              )
            }
          >
            {slot === "outfitId" ? "Wear it" : "Set it"}
          </button>
        ) : owned ? (
          <span className="status-chip status-chip--available">Worn ✓</span>
        ) : shopUnavailable ? (
          <button type="button" disabled>
            Unavailable
          </button>
        ) : onPurchase ? (
          <button
            type="button"
            disabled={purchasingId === item.id}
            onClick={() => void handlePurchase(item.id)}
          >
            {purchasingId === item.id
              ? "Buying…"
              : affordable
                ? `Buy for ${item.price} ⭐`
                : `Need ${item.price - (balance ?? 0)} more ⭐`}
          </button>
        ) : (
          <Link className="account-link" href="/auth/login">
            Sign in to buy
          </Link>
        )}
      </article>
    );
  }

  function renderSlotPicker(
    title: string,
    items: readonly AccessoryDefinition[],
    selectedId: string,
    slot: keyof PetCustomization,
  ) {
    return (
      <>
        <h3>{title}</h3>
        <div className="support-grid">
          {items.map((item) => renderItemCard(item, selectedId, slot))}
        </div>
      </>
    );
  }

  return (
    <>
      <section className="panel pet-panel" aria-labelledby="pet-heading">
        <h2 id="pet-heading">
          {pet.name} 🐾 <span className="motion-note">{mood}</span>
        </h2>
        {syncLabel ? <p className="motion-note">{syncLabel}</p> : null}
        <p className="tag-row" aria-label="Pet status">
          <span className="status-chip">Mood: {mood}</span>
          <span className="status-chip">Animation: {petAnimationLabel(animation)}</span>
          <span className="status-chip">
            Outfit: {OUTFIT_ITEMS.find((i) => i.id === pet.outfitId)?.name ?? pet.outfitId}
          </span>
          <span className="status-chip">
            Background:{" "}
            {BACKGROUND_ITEMS.find((i) => i.id === pet.backgroundId)?.name ?? pet.backgroundId}
          </span>
        </p>

        <div
          className={`sanctuary-scene sanctuary-bg--${pet.backgroundId} pet-anim--${animation}`}
        >
          <span className="sanctuary-bg-emoji" aria-hidden="true">
            {BACKGROUND_EMOJI[pet.backgroundId] ?? ""}
          </span>
          {pet.decorationId !== "none" ? (
            <span className="sanctuary-decor-top" aria-hidden="true">
              {DECORATION_EMOJI[pet.decorationId] ?? ""}
            </span>
          ) : null}
          {pet.roomObjectId !== "none" ? (
            <span className="sanctuary-room-object" aria-hidden="true">
              {ROOM_OBJECT_ITEMS.find((i) => i.id === pet.roomObjectId)?.icon}
            </span>
          ) : null}
          <button
            type="button"
            className="sanctuary-cat-button"
            onClick={() => void handleInteract()}
            aria-label={`Pet ${pet.name} (counts as an interaction ♡)`}
          >
            <PixelCat animation={animation} outfitId={pet.outfitId} equipped={ownedIds} />
          </button>
          {heartBurst > 0 ? (
            <span key={heartBurst} className="heart-pop" aria-hidden="true">
              💗
            </span>
          ) : null}
          {animation === "sleep" ? (
            <span className="sanctuary-zzz" aria-hidden="true">
              z Z z
            </span>
          ) : null}
        </div>
        <p className="motion-note">
          Tap {pet.name} to say hello ♡ The cat stays inside this sanctuary —
          it never floats over your other pages.
        </p>

        <div className="theme-options segmented-control pet-anim-picker" role="group" aria-label="Pet animation">
          {PET_ANIMATIONS.map((entry) =>
            entry.id === "interaction" ? (
              <button
                key={entry.id}
                type="button"
                aria-pressed={animation === entry.id}
                onClick={() => void handleInteract()}
              >
                {entry.label}
              </button>
            ) : (
              <button
                key={entry.id}
                type="button"
                aria-pressed={animation === entry.id}
                onClick={() => pickAnimation(entry.id)}
              >
                {entry.label}
              </button>
            ),
          )}
        </div>

        <p>
          {pet.name} says hello! So far: {pet.petsGiven} pets given ·{" "}
          {pet.treatsGiven} treats · {activityToday} caring moments today
          (check-in, habits, journal).
        </p>
        {error ? (
          <p className="error-message" role="alert">
            {error}
          </p>
        ) : null}
        {status ? (
          <p className="success-message" role="status">
            {status}
          </p>
        ) : null}
        <div className="inline-actions">
          <button type="button" onClick={() => void handleInteract()}>
            Interact ♡
          </button>
          <button type="button" onClick={() => void handleFeed()}>
            Feed a treat 🍓
          </button>
        </div>

        <form className="profile-form" onSubmit={handleRename} noValidate>
          <div className="profile-form-field">
            <label htmlFor="pet-name">Rename your pet</label>
            <input
              id="pet-name"
              type="text"
              value={nameDraft}
              maxLength={30}
              onChange={(event) => setNameDraft(event.target.value)}
            />
          </div>
          <div className="inline-actions">
            <button type="submit">Save name</button>
          </div>
        </form>

        <p className="motion-note">
          <button type="button" className="text-button" onClick={() => setConfirmReset(true)}>
            Reset pet on this device
          </button>
        </p>
        <Modal
          open={confirmReset}
          title={`Reset ${pet.name}?`}
          onClose={() => setConfirmReset(false)}
        >
          <p>
            Name, counts, and sanctuary selections will be removed from this
            device. Purchased items stay in your account collection. This
            cannot be undone, but you can welcome a new pet anytime.
          </p>
          <div className="inline-actions">
            <button type="button" onClick={handleReset}>
              Yes, reset my pet
            </button>
            <button type="button" onClick={() => setConfirmReset(false)}>
              Keep {pet.name}
            </button>
          </div>
        </Modal>
      </section>

      <section className="panel" aria-labelledby="customize-heading">
        <h2 id="customize-heading">
          Customize the sanctuary 🎀{" "}
          {balance !== null ? (
            <span className="status-chip status-chip--available">{balance} pts</span>
          ) : null}
        </h2>
        <p className="motion-note">
          Earn points by showing up for yourself (see{" "}
          <Link href="/lotus/rewards">Rewards</Link>), then spend them here.
          Buying is atomic and server-checked — replaying never
          double-charges, and points can never be bought with real money.
        </p>
        {shopUnavailable ? (
          <p className="motion-note" role="status">
            Shop is unavailable right now — your pet, points, and unlocked
            items are unaffected. Free items can still be selected below.
          </p>
        ) : null}
        {renderSlotPicker("Outfits", OUTFIT_ITEMS, currentCustomization.outfitId, "outfitId")}
        {renderSlotPicker(
          "Sanctuary backgrounds",
          BACKGROUND_ITEMS,
          currentCustomization.backgroundId,
          "backgroundId",
        )}
        {renderSlotPicker(
          "Wall decorations",
          DECORATION_ITEMS,
          currentCustomization.decorationId,
          "decorationId",
        )}
        {renderSlotPicker(
          "Room objects",
          ROOM_OBJECT_ITEMS,
          currentCustomization.roomObjectId,
          "roomObjectId",
        )}
        <h3>Accessories (worn together)</h3>
        <div className="support-grid">
          {ACCESSORIES.map((item) => renderItemCard(item, null, null))}
        </div>
        {shopError ? (
          <p className="error-message" role="alert">
            {shopError}
          </p>
        ) : null}
        {shopStatus ? (
          <p className="success-message" role="status">
            {shopStatus}
          </p>
        ) : null}
      </section>

      <section className="panel" aria-labelledby="collection-heading">
        <h2 id="collection-heading">Collection &amp; history 🐾</h2>
        {collectedItems.length === 0 ? (
          <p className="motion-note">
            No purchased items yet — your collection will gather here as you
            earn and buy. Free sanctuary items (Sunlit Meadow, Cozy Room) are
            always available above.
          </p>
        ) : (
          <div className="stack-list">
            {collectedItems.map((item) => {
              const purchasedAt = purchasedAtById.get(item.id);
              return (
                <article className="empty-state" key={item.id}>
                  <h3>
                    {item.icon} {item.name}
                  </h3>
                  <p className="motion-note">
                    {item.kind === "accessory"
                      ? "Accessory"
                      : item.kind === "outfit"
                        ? "Outfit"
                        : item.kind === "background"
                          ? "Background"
                          : "Decoration / room object"}
                    {purchasedAt
                      ? ` · collected ${new Date(purchasedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}`
                      : " · in your collection ✓"}
                  </p>
                </article>
              );
            })}
          </div>
        )}
        <p className="tag-row" aria-label="Pet history">
          <span className="status-chip">♡ {pet.petsGiven} pets given</span>
          <span className="status-chip">🍓 {pet.treatsGiven} treats</span>
          <span className="status-chip">
            Last hello: {pet.lastInteractDate ?? "not yet — whenever you're ready"}
          </span>
          <span className="status-chip">
            Together since:{" "}
            {syncedPetCreatedAt
              ? new Date(syncedPetCreatedAt).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })
              : "this device"}
          </span>
        </p>
        <p className="motion-note">
          Every number here only ever grows with kindness. Skipping days
          changes nothing — {pet.name} is simply resting peacefully until
          you visit again.
        </p>
      </section>
    </>
  );
}
