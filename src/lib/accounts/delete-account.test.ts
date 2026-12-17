import { describe, expect, it, vi } from "vitest";
import {
  DeleteAccountAuthorizationError,
  deleteOwnAccount,
} from "./delete-account";

describe("deleteOwnAccount", () => {
  it("calls the deleter with the verified user id", async () => {
    const deleter = vi.fn(async () => {});
    await deleteOwnAccount("  user-a  ", deleter);
    expect(deleter).toHaveBeenCalledWith("user-a");
  });

  it("rejects unauthenticated deletes without calling the deleter", async () => {
    const deleter = vi.fn(async () => {});
    await expect(deleteOwnAccount("", deleter)).rejects.toBeInstanceOf(
      DeleteAccountAuthorizationError,
    );
    await expect(deleteOwnAccount(null, deleter)).rejects.toBeInstanceOf(
      DeleteAccountAuthorizationError,
    );
    expect(deleter).not.toHaveBeenCalled();
  });

  it("sanitizes provider failures to a generic message", async () => {
    const deleter = vi.fn(async () => {
      throw new Error("raw secret provider detail xyz");
    });
    await expect(deleteOwnAccount("user-a", deleter)).rejects.toThrow(
      "Account deletion failed.",
    );
    await expect(deleteOwnAccount("user-a", deleter)).rejects.not.toThrow(
      /secret|xyz/,
    );
  });
});
