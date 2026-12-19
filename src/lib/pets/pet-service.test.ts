import { describe, expect, it } from "vitest";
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
  type PetRepository,
  type SavedPet,
} from "./pet-service";

const USER = "user-a";
const OTHER = "user-b";
const TODAY = "2026-12-16";

class FakePetRepository implements PetRepository {
  pet: SavedPet | null = null;
  createCalls = 0;
  ownedItemIds: string[] = [];

  async createOwn(record: Parameters<PetRepository["createOwn"]>[0]) {
    this.createCalls += 1;
    this.pet = {
      ...record,
      createdAt: "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T10:00:00.000Z",
    };
    return this.pet;
  }

  async getOwn(userId: string) {
    return this.pet && this.pet.userId === userId ? this.pet : null;
  }

  async renameOwn(userId: string, name: string) {
    if (!this.pet || this.pet.userId !== userId) return null;
    this.pet = { ...this.pet, name };
    return this.pet;
  }

  async recordInteractionOwn(userId: string, date: string) {
    if (!this.pet || this.pet.userId !== userId) return null;
    this.pet = {
      ...this.pet,
      petsGiven: this.pet.petsGiven + 1,
      lastInteractDate: date,
    };
    return this.pet;
  }

  async recordTreatOwn(userId: string) {
    if (!this.pet || this.pet.userId !== userId) return null;
    this.pet = { ...this.pet, treatsGiven: this.pet.treatsGiven + 1 };
    return this.pet;
  }

  async deleteOwn(userId: string) {
    if (!this.pet || this.pet.userId !== userId) return null;
    const deleted = this.pet;
    this.pet = null;
    return deleted;
  }

  async updateCustomizationOwn(
    userId: string,
    customization: Parameters<PetRepository["updateCustomizationOwn"]>[1],
  ) {
    if (!this.pet || this.pet.userId !== userId) return null;
    this.pet = { ...this.pet, ...customization };
    return this.pet;
  }

  async listOwnedItemIdsOwn() {
    return [...this.ownedItemIds];
  }
}

describe("createOwnPet", () => {
  it("creates with seeded local counters under the owner", async () => {
    const repo = new FakePetRepository();
    const saved = await createOwnPet(
      USER,
      { name: " Mochi ", petsGiven: 3, treatsGiven: 1, lastInteractDate: "2026-12-15" },
      repo,
    );
    expect(saved).toMatchObject({
      userId: USER,
      name: "Mochi",
      petsGiven: 3,
      treatsGiven: 1,
      lastInteractDate: "2026-12-15",
    });
  });

  it("defaults counters to zero and rejects bad input without repo calls", async () => {
    const repo = new FakePetRepository();
    const saved = await createOwnPet(USER, { name: "Mochi" }, repo);
    expect(saved.petsGiven).toBe(0);

    const repo2 = new FakePetRepository();
    for (const bad of [
      { name: "  " },
      { name: "x".repeat(31) },
      { name: "Ok", petsGiven: -1 },
      { name: "Ok", treatsGiven: 1.5 },
      { name: "Ok", lastInteractDate: "2026-02-31" },
      { name: 42 },
    ]) {
      await expect(createOwnPet(USER, bad, repo2)).rejects.toBeInstanceOf(
        PetValidationError,
      );
    }
    await expect(createOwnPet("", { name: "Mochi" }, repo2)).rejects.toBeInstanceOf(
      PetAuthorizationError,
    );
    expect(repo2.createCalls).toBe(0);
  });
});

describe("pet interactions + ownership", () => {
  it("interact/feed increment via repository and stamp the date", async () => {
    const repo = new FakePetRepository();
    const pet = await createOwnPet(USER, { name: "Mochi" }, repo);
    expect((await interactOwnPet(USER, TODAY, repo)).petsGiven).toBe(1);
    expect((await interactOwnPet(USER, TODAY, repo)).lastInteractDate).toBe(TODAY);
    expect((await feedOwnPet(USER, repo)).treatsGiven).toBe(1);
    expect(pet.petsGiven).toBe(0); // original untouched
  });

  it("missing pet is NotFound; foreign rows are Authorization errors", async () => {
    const repo = new FakePetRepository();
    await expect(getOwnPet(USER, repo)).rejects.toBeInstanceOf(PetNotFoundError);
    await expect(feedOwnPet(USER, repo)).rejects.toBeInstanceOf(PetNotFoundError);

    const foreign: SavedPet = {
      userId: OTHER,
      name: "Theirs",
      petsGiven: 0,
      treatsGiven: 0,
      lastInteractDate: null,
      outfitId: "none",
      backgroundId: "meadow",
      decorationId: "none",
      roomObjectId: "none",
      createdAt: "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T10:00:00.000Z",
    };
    const broken: PetRepository = {
      createOwn: async () => foreign,
      getOwn: async () => foreign,
      renameOwn: async () => foreign,
      recordInteractionOwn: async () => foreign,
      recordTreatOwn: async () => foreign,
      deleteOwn: async () => foreign,
      updateCustomizationOwn: async () => foreign,
      listOwnedItemIdsOwn: async () => [],
    };
    await expect(getOwnPet(USER, broken)).rejects.toBeInstanceOf(PetAuthorizationError);
    await expect(renameOwnPet(USER, "Mine", broken)).rejects.toBeInstanceOf(
      PetAuthorizationError,
    );
    await expect(interactOwnPet(USER, TODAY, broken)).rejects.toBeInstanceOf(
      PetAuthorizationError,
    );
    await expect(deleteOwnPet(USER, broken)).rejects.toBeInstanceOf(
      PetAuthorizationError,
    );
  });

  it("customization requires ownership for priced items, free items always allowed", async () => {
    const repo = new FakePetRepository();
    await createOwnPet(USER, { name: "Mochi" }, repo);
    // Free background swap works with nothing owned.
    const changed = await updateOwnPetCustomization(
      USER,
      { outfitId: "none", backgroundId: "cozy-room", decorationId: "none", roomObjectId: "none" },
      repo,
    );
    expect(changed.backgroundId).toBe("cozy-room");
    // Priced outfit without ownership is rejected before any write.
    await expect(
      updateOwnPetCustomization(
        USER,
        { outfitId: "spring-sweater", backgroundId: "cozy-room", decorationId: "none", roomObjectId: "none" },
        repo,
      ),
    ).rejects.toBeInstanceOf(PetValidationError);
    expect((await getOwnPet(USER, repo)).outfitId).toBe("none");
    // Once owned (as the spend RPC would record), selection succeeds.
    repo.ownedItemIds = ["spring-sweater", "sunset-garden"];
    const worn = await updateOwnPetCustomization(
      USER,
      { outfitId: "spring-sweater", backgroundId: "sunset-garden", decorationId: "none", roomObjectId: "none" },
      repo,
    );
    expect(worn).toMatchObject({ outfitId: "spring-sweater", backgroundId: "sunset-garden" });
    // Unknown ids + signed-out both rejected.
    await expect(
      updateOwnPetCustomization(USER, { backgroundId: "nope" }, repo),
    ).rejects.toBeInstanceOf(PetValidationError);
    await expect(
      updateOwnPetCustomization("", { backgroundId: "meadow" }, repo),
    ).rejects.toBeInstanceOf(PetAuthorizationError);
  });

  it("rename/delete round-trip; bad interaction dates rejected", async () => {
    const repo = new FakePetRepository();
    await createOwnPet(USER, { name: "Mochi" }, repo);
    expect((await renameOwnPet(USER, " Biscuit ", repo)).name).toBe("Biscuit");
    await expect(interactOwnPet(USER, "2026-13-40", repo)).rejects.toBeInstanceOf(
      PetValidationError,
    );
    await deleteOwnPet(USER, repo);
    await expect(getOwnPet(USER, repo)).rejects.toBeInstanceOf(PetNotFoundError);
  });
});
