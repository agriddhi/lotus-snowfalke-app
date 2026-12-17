// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthForm } from "./auth-form";
import { SignOutButton } from "./sign-out-button";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));

vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({ auth: mocks }),
}));

const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const originalKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function configureEnv() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
}

function clearEnv() {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
}

beforeEach(() => {
  vi.clearAllMocks();
  clearEnv();
});

afterEach(() => {
  cleanup();
  if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = originalKey;
});

function fillCredentials() {
  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: "tester@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: "correct horse battery staple" },
  });
  const confirm = screen.queryByLabelText(/confirm password/i);
  if (confirm) {
    fireEvent.change(confirm, {
      target: { value: "correct horse battery staple" },
    });
  }
  const username = screen.queryByLabelText(/username/i);
  if (username) {
    fireEvent.change(username, { target: { value: "tester_07" } });
  }
  const agree = screen.queryByLabelText(/agree/i);
  if (agree) {
    fireEvent.click(agree);
  }
}

describe("AuthForm", () => {
  it("shows honest unavailable state without collecting credentials when unconfigured", () => {
    render(<AuthForm mode="login" />);
    expect(screen.getByText(/Sign-in unavailable/i)).toBeTruthy();
    expect(screen.queryByLabelText(/email/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /sign in/i })).toBeNull();
  });

  it("signs in with mocked client and navigates to settings", async () => {
    configureEnv();
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    render(<AuthForm mode="login" />);
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => expect(mocks.signInWithPassword).toHaveBeenCalledTimes(1));
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: "tester@example.com",
      password: "correct horse battery staple",
    });
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/lotus/settings"));
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("shows generic login error without leaking provider details", async () => {
    configureEnv();
    mocks.signInWithPassword.mockResolvedValue({
      error: { message: "SECRET invalid credentials for tester@example.com" },
    });
    const { container } = render(<AuthForm mode="login" />);
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Could not sign in");
    expect(container.textContent).not.toContain("SECRET");
  });

  it("sign-up without session shows email-confirmation status and clears password", async () => {
    configureEnv();
    mocks.signUp.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    render(<AuthForm mode="signup" />);
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    const status = await screen.findByRole("status");
    expect(status.textContent).toContain("check your inbox");
    expect((screen.getByLabelText(/^password$/i) as HTMLInputElement).value).toBe("");
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("sign-up rejects a short password locally without calling Supabase", async () => {
    configureEnv();
    render(<AuthForm mode="signup" />);
    fillCredentials();
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "abc" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "abc" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("at least 6 characters");
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("sign-up surfaces the provider password-length message specifically", async () => {
    configureEnv();
    mocks.signUp.mockResolvedValue({
      data: { session: null },
      error: { message: "Password should be at least 6 characters" },
    });
    render(<AuthForm mode="signup" />);
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("at least 6 characters");
    expect(alert.textContent).not.toContain("Could not create account");
  });

  it("sign-up rejects mismatched confirmation without calling Supabase", async () => {
    configureEnv();
    render(<AuthForm mode="signup" />);
    fillCredentials();
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "something else entirely" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("do not match");
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("sign-up validates reserved usernames locally", async () => {
    configureEnv();
    render(<AuthForm mode="signup" />);
    fillCredentials();
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "admin" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("reserved");
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("password visibility toggle switches input type", async () => {
    configureEnv();
    render(<AuthForm mode="login" />);
    const input = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    expect(input.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: /show password/i }));
    await waitFor(() => expect(input.type).toBe("text"));
    fireEvent.click(screen.getByRole("button", { name: /hide password/i }));
    await waitFor(() => expect(input.type).toBe("password"));
  });

  it("forgot-password sends a generic reset email request", async () => {
    configureEnv();
    mocks.resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<AuthForm mode="login" />);
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "tester@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /forgot password/i }));
    fireEvent.click(screen.getByRole("button", { name: /send reset email/i }));

    await waitFor(() =>
      expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith(
        "tester@example.com",
        expect.objectContaining({
          redirectTo: expect.stringContaining("/auth/reset"),
        }),
      ),
    );
    const status = await screen.findByRole("status");
    expect(status.textContent).toContain("reset link is on its way");
  });

  it("sign-up with session navigates to settings", async () => {
    configureEnv();
    mocks.signUp.mockResolvedValue({
      data: { session: { access_token: "test-token" } },
      error: null,
    });
    render(<AuthForm mode="signup" />);
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/lotus/settings"));
    expect(mocks.signUp).toHaveBeenCalledWith({
      email: "tester@example.com",
      password: "correct horse battery staple",
      options: { data: { username: "tester_07" } },
    });
  });
});

describe("SignOutButton", () => {
  it("signs out via mocked client and returns home", async () => {
    configureEnv();
    mocks.signOut.mockResolvedValue({ error: null });
    render(<SignOutButton />);
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => expect(mocks.signOut).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/lotus"));
    expect(mocks.refresh).toHaveBeenCalled();
  });
});