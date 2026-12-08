import { describe, expect, it } from "vitest";
import { canPerformProfileAction } from "./profile-policy";

const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";

describe("server-side profile ownership policy", () => {
  it("allows only authenticated owner for every profile action", () => {
    for (const action of ["read", "create", "update", "delete"] as const) {
      expect(canPerformProfileAction(userA, userA, action)).toBe(true);
      expect(canPerformProfileAction(userA, userB, action)).toBe(false);
      expect(canPerformProfileAction(userB, userA, action)).toBe(false);
      expect(canPerformProfileAction(null, userA, action)).toBe(false);
      expect(canPerformProfileAction(undefined, userA, action)).toBe(false);
      expect(canPerformProfileAction("", userA, action)).toBe(false);
    }
  });

  it("never treats client-provided ownership or hidden UI as sufficient", () => {
    expect(canPerformProfileAction(userB, userA, "read")).toBe(false);
    expect(canPerformProfileAction(userB, userA, "update")).toBe(false);
  });
});
