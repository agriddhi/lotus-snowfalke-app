import { describe, expect, it } from "vitest";
import { ACCESSORIES } from "./accessories";
import {
  AccessoryAuthorizationError,
  AccessoryValidationError,
  InsufficientPointsError,
  getOwnAccessories,
  purchaseOwnAccessory,
  type AccessoryRepository,
  type OwnedAccessoryRow,
} from "./accessory-service";
import { accessoryById } from "./accessories";

class FakeAccessoryRepository implements AccessoryRepository {
  owned: OwnedAccessoryRow[] = [];
  balance = 100;
  purchaseCalls = 0;

  async listCatalogue() {
    return [...ACCESSORIES];
  }

  async listOwnedOwn() {
    return [...this.owned];
  }

  async purchaseOwn(
    _userId: string,
    accessoryId: string,
  ): Promise<Awaited<ReturnType<AccessoryRepository["purchaseOwn"]>>> {
    this.purchaseCalls += 1;
    const definition = accessoryById(accessoryId);
    if (!definition) {
      throw new AccessoryValidationError("accessory", "Unknown accessory.");
    }
    if (this.owned.some((row) => row.accessoryId === accessoryId)) {
      return {
        spent: false,
        alreadyOwned: true,
        entryId: null,
        delta: 0,
        reason: "accessory_purchase",
        referenceDate: "2026-12-16",
        createdAt: "2026-12-16T12:00:00.000Z",
      };
    }
    if (this.balance < definition.price) {
      throw new InsufficientPointsError();
    }
    this.balance -= definition.price;
    this.owned.push({
      accessoryId,
      purchasedAt: "2026-12-16T12:00:00.000Z",
    });
    return {
      spent: true,
      alreadyOwned: false,
      entryId: "ledger-spend-1",
      delta: -definition.price,
      reason: "accessory_purchase",
      referenceDate: "2026-12-16",
      createdAt: "2026-12-16T12:00:00.000Z",
    };
  }

  async getBalanceOwn() {
    return this.balance;
  }
}

const USER = "user-a";

describe("getOwnAccessories", () => {
  it("merges ownership into catalogue statuses and drops unknown owned ids", async () => {
    const repo = new FakeAccessoryRepository();
    repo.owned = [
      { accessoryId: "bow", purchasedAt: "2026-12-16T12:00:00.000Z" },
      { accessoryId: "not-real", purchasedAt: "2026-12-16T12:00:00.000Z" },
    ];
    const statuses = await getOwnAccessories(USER, repo);
    expect(statuses).toHaveLength(4);
    expect(statuses.find((s) => s.id === "bow")).toMatchObject({
      owned: true,
      purchasedAt: "2026-12-16T12:00:00.000Z",
    });
    expect(statuses.find((s) => s.id === "crown")?.owned).toBe(false);
  });

  it("requires authentication", async () => {
    const repo = new FakeAccessoryRepository();
    await expect(getOwnAccessories("", repo)).rejects.toBeInstanceOf(
      AccessoryAuthorizationError,
    );
  });
});

describe("purchaseOwnAccessory", () => {
  it("spends atomically (fake mirrors RPC), returns balance + owned ids", async () => {
    const repo = new FakeAccessoryRepository();
    const result = await purchaseOwnAccessory(USER, "bow", repo);
    expect(result).toEqual({
      purchased: true,
      alreadyOwned: false,
      amount: 80,
      balance: 20,
      ownedIds: ["bow"],
    });
  });

  it("replay is already-owned with no second charge", async () => {
    const repo = new FakeAccessoryRepository();
    await purchaseOwnAccessory(USER, "star-clip", repo);
    const replay = await purchaseOwnAccessory(USER, "star-clip", repo);
    expect(replay).toMatchObject({
      purchased: false,
      alreadyOwned: true,
      amount: 0,
      balance: 50,
    });
    expect(repo.owned).toHaveLength(1);
  });

  it("insufficient balance raises InsufficientPointsError", async () => {
    const repo = new FakeAccessoryRepository();
    repo.balance = 10;
    await expect(purchaseOwnAccessory(USER, "crown", repo)).rejects.toBeInstanceOf(
      InsufficientPointsError,
    );
    expect(repo.owned).toHaveLength(0);
  });

  it("validates accessory ids without calling purchase", async () => {
    const repo = new FakeAccessoryRepository();
    for (const bad of ["", "nope", 42, null]) {
      await expect(purchaseOwnAccessory(USER, bad, repo)).rejects.toBeInstanceOf(
        AccessoryValidationError,
      );
    }
    await expect(purchaseOwnAccessory("", "bow", repo)).rejects.toBeInstanceOf(
      AccessoryAuthorizationError,
    );
    expect(repo.purchaseCalls).toBe(0);
  });
});
