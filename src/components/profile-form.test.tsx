// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileForm } from "./profile-form";

afterEach(cleanup);

function saveButton() {
  return screen.getByRole("button", { name: /save profile|saving/i });
}

function checkbox(name: RegExp) {
  return screen.getByRole("checkbox", { name }) as HTMLInputElement;
}

function usernameInput() {
  return screen.getByRole("textbox", { name: /username/i }) as HTMLInputElement;
}

function validSubmission(onSave = vi.fn()) {
  render(<ProfileForm onSave={onSave} />);
  fireEvent.change(usernameInput(), { target: { value: "Tester_123" } });
  fireEvent.click(saveButton());
  return onSave;
}

describe("ProfileForm — real accessible provider-independent component", () => {
  it("renders safe defaults + honest scope + real controls + no placeholder", () => {
    const { container } = render(<ProfileForm onSave={vi.fn()} />);

    expect(usernameInput().value).toBe("");
    expect(checkbox(/keep journal private/i).checked).toBe(true);
    expect(checkbox(/keep check-ins private/i).checked).toBe(true);
    expect(checkbox(/opt in to health-related tracking/i).checked).toBe(false);
    expect(checkbox(/enable sensitive modules/i).checked).toBe(false);
    expect(checkbox(/enable reminders/i).checked).toBe(false);
    expect(screen.getByText(/private \+ opt-in-off defaults/i)).toBeTruthy();
    expect(screen.getByText(/no public sharing in this milestone/i)).toBeTruthy();
    expect(screen.getByText(/global uniqueness still requires server verification/i)).toBeTruthy();
    expect(container.querySelector("form")?.noValidate).toBe(true);
    expect(saveButton().hasAttribute("disabled")).toBe(false);
    expect(container.textContent?.toLowerCase()).not.toContain("placeholder");
  });

  it("renders injected username as escaped value, never as injected markup", () => {
    const attack = '<img src=x onerror="alert(1)">';
    const { container } = render(
      <ProfileForm initialValues={{ username: attack }} onSave={vi.fn()} />,
    );

    expect(usernameInput().value).toBe(attack);
    expect(container.querySelector("img")).toBeNull();
    expect(container.innerHTML).not.toContain('onerror="alert(1)"><');
  });

  it("blocks empty + invalid + reserved + injection + whitespace + duplicate + invalid-length usernames", async () => {
    const onSave = vi.fn();
    render(<ProfileForm onSave={onSave} />);

    for (const value of [
      "",
      "ab",
      "a".repeat(25),
      "admin",
      "Snowflake",
      "test er",
      "test-er",
      "test.er",
      "testér",
      "_tester",
      "tester_",
      "test__er",
      " tester",
      "tester ",
      
      '<img src=x onerror="alert(1)">',
    ]) {
      fireEvent.change(usernameInput(), { target: { value } });
      fireEvent.click(saveButton());
      expect(onSave).not.toHaveBeenCalled();
      expect(screen.getByRole("alert").textContent?.length).toBeGreaterThan(0);
    }
  });

  it("submits validated username + current private + opt-in-off choices + enabled choices", async () => {
    const onSave = vi.fn(async () => {});
    render(<ProfileForm onSave={onSave} />);

    fireEvent.change(usernameInput(), { target: { value: "Tester_123" } });
    fireEvent.click(checkbox(/keep journal private/i)); // private by default; explicitly user-controlled
    fireEvent.click(checkbox(/keep check-ins private/i));
    fireEvent.click(checkbox(/opt in to health-related tracking/i));
    fireEvent.click(checkbox(/enable sensitive modules/i));
    fireEvent.click(checkbox(/enable reminders/i));
    fireEvent.click(saveButton());

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({
      username: "Tester_123",
      journalPrivate: false,
      checkInsPrivate: false,
      healthDataOptIn: true,
      sensitiveModulesEnabled: true,
      remindersEnabled: true,
    });
    expect(await screen.findByRole("status")).toHaveProperty(
      "textContent",
      expect.stringContaining("Save handler completed"),
    );
  });

  it("submits private + opt-in-off values without changing defaults", async () => {
    const onSave = await validSubmission(vi.fn(async () => {}));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({
      username: "Tester_123",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });
  });

  it("shows safe error + does not expose provider/private error details", async () => {
    const onSave = vi.fn(async () => {
      throw new Error("SECRET database password + private journal content");
    });
    const { container } = render(<ProfileForm onSave={onSave} />);
    fireEvent.change(usernameInput(), { target: { value: "tester" } });
    fireEvent.click(saveButton());

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Could not save profile");
    expect(container.textContent).not.toContain("SECRET");
    expect(container.textContent).not.toContain("private journal content");
    expect(container.textContent).not.toContain("database password");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("sets pending + prevents duplicate submission + restores after completion", async () => {
    let releaseSave!: () => void;
    const onSave = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          releaseSave = resolve;
        }),
    );
    const { container } = render(<ProfileForm onSave={onSave} />);
    const form = container.querySelector("form");
    expect(form).not.toBeNull();

    fireEvent.change(usernameInput(), { target: { value: "tester" } });
    fireEvent.submit(form!);
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(form?.getAttribute("aria-busy")).toBe("true");
    expect(saveButton().hasAttribute("disabled")).toBe(true);
    expect(saveButton().textContent).toContain("Saving");

    fireEvent.submit(form!);
    fireEvent.click(saveButton());
    expect(onSave).toHaveBeenCalledTimes(1);

    releaseSave();
    await waitFor(() =>
      expect(form?.getAttribute("aria-busy")).toBe("false"),
    );
    expect(saveButton().hasAttribute("disabled")).toBe(false);
  });

  it("supports real cancel without calling onSave", () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    render(<ProfileForm onSave={onSave} onCancel={onCancel} />);
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });
});
