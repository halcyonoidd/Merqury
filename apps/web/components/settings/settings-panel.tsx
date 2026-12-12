"use client";

import { useRef, useState, type FormEvent } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LogoutButton } from "@/components/layout/logout-button";
import { useTheme, type AppearanceTheme } from "@/components/theme/theme-provider";

export type UserSettings = {
  id: string;
  name: string;
  email: string;
  preferredCurrency: "IDR" | "USD";
  locale: string;
  appearanceTheme: AppearanceTheme;
  createdAt: string;
};

type SettingsSection = "profile" | "preferences" | "appearance";

function messageFrom(data: unknown, fallback: string) {
  if (typeof data !== "object" || data === null || !("message" in data)) {
    return fallback;
  }
  const message = (data as { message?: unknown }).message;
  if (typeof message === "string") return message;
  if (Array.isArray(message) && message.every((item) => typeof item === "string")) {
    return message.join(" ");
  }
  return fallback;
}

const sectionCard =
  "scroll-mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7";
const fieldClass =
  "mt-2 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--primary)]";
const primaryButton =
  "inline-flex min-h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButton =
  "inline-flex min-h-10 items-center justify-center rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]";

export function SettingsPanel({
  initialSettings,
}: {
  initialSettings: UserSettings;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [name, setName] = useState(initialSettings.name);
  const [preferredCurrency, setPreferredCurrency] = useState(
    initialSettings.preferredCurrency,
  );
  const [appearanceTheme, setAppearanceTheme] = useState(
    initialSettings.appearanceTheme,
  );
  const [savingSection, setSavingSection] = useState<SettingsSection | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    section: string;
    message: string;
    error: boolean;
  } | null>(null);
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const passwordFormRef = useRef<HTMLFormElement>(null);
  const { setTheme } = useTheme();

  async function saveSettings(
    event: FormEvent<HTMLFormElement>,
    section: SettingsSection,
  ) {
    event.preventDefault();
    setFeedback(null);
    const payload =
      section === "profile"
        ? { name: name.trim() }
        : section === "preferences"
          ? { preferredCurrency }
          : { appearanceTheme };

    if (section === "profile" && !name.trim()) {
      setFeedback({
        section,
        message: "Enter a display name before saving.",
        error: true,
      });
      return;
    }

    setSavingSection(section);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(messageFrom(data, "Unable to save these settings."));
      }

      const updated = data as UserSettings;
      setSettings(updated);
      setName(updated.name);
      setPreferredCurrency(updated.preferredCurrency);
      setAppearanceTheme(updated.appearanceTheme);
      if (section === "appearance") setTheme(updated.appearanceTheme);
      setFeedback({
        section,
        message: "Your settings have been saved.",
        error: false,
      });
    } catch (error) {
      setFeedback({
        section,
        message:
          error instanceof Error ? error.message : "Unable to save these settings.",
        error: true,
      });
    } finally {
      setSavingSection(null);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (newPassword.length < 8 || newPassword.length > 72) {
      setPasswordError("Use a new password between 8 and 72 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Your new passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("Choose a password different from your current one.");
      return;
    }

    setSavingPassword(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
        cache: "no-store",
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(messageFrom(data, "Unable to update your password."));
      }
      passwordFormRef.current?.reset();
      setPasswordMessage("Your password has been updated.");
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Unable to update your password.",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  function clearPasswordForm() {
    passwordFormRef.current?.reset();
    setPasswordError("");
    setPasswordMessage("");
  }

  const createdAt = new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(settings.createdAt));

  return (
    <AppShell
      title="Settings"
      description="Manage your profile, preferences, and security."
      currentPage="settings"
    >
      <div className="space-y-7">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[var(--primary)]">
            Your workspace
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.8px] sm:text-[28px]">
            Make MERQURY yours.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
            Your financial records stay as they were. These settings only change
            your account details and how MERQURY looks and feels.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-8">
          <nav
            aria-label="Settings sections"
            className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-6 lg:block lg:self-start lg:overflow-visible"
          >
            {[
              ["Profile", "#profile"],
              ["Preferences", "#preferences"],
              ["Appearance", "#appearance"],
              ["Security", "#security"],
              ["Account", "#account"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="shrink-0 rounded-lg border border-transparent px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)] focus-visible:outline-offset-2 lg:mb-1 lg:block"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="min-w-0 space-y-5 sm:space-y-6">
            <section id="profile" aria-labelledby="profile-heading" className={sectionCard}>
              <div className="mb-6">
                <h3 id="profile-heading" className="text-base font-semibold">
                  Profile
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Your personal information and account details.
                </p>
              </div>
              <form
                onSubmit={(event) => saveSettings(event, "profile")}
                className="space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-name"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Display name
                    </label>
                    <input
                      id="settings-name"
                      name="name"
                      autoComplete="name"
                      maxLength={100}
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="settings-email"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Email address
                    </label>
                    <input
                      id="settings-email"
                      value={settings.email}
                      readOnly
                      aria-readonly="true"
                      className={`${fieldClass} cursor-not-allowed text-[var(--text-muted)]`}
                    />
                    <p className="mt-2 text-xs text-[var(--text-muted)]">
                      Email changes are not available for this account yet.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[var(--text-muted)]">
                    Member since {createdAt}
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setName(settings.name);
                        setFeedback(null);
                      }}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingSection === "profile"}
                      className={primaryButton}
                    >
                      {savingSection === "profile" ? "Saving..." : "Save profile"}
                    </button>
                  </div>
                </div>
                {feedback?.section === "profile" && (
                  <p
                    role={feedback.error ? "alert" : "status"}
                    className={`text-sm ${feedback.error ? "text-[var(--danger)]" : "text-[var(--success)]"}`}
                  >
                    {feedback.message}
                  </p>
                )}
              </form>
            </section>

            <section
              id="preferences"
              aria-labelledby="preferences-heading"
              className={sectionCard}
            >
              <div className="mb-6">
                <h3 id="preferences-heading" className="text-base font-semibold">
                  Preferences
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Choose the default currency for new financial records.
                </p>
              </div>
              <form
                onSubmit={(event) => saveSettings(event, "preferences")}
                className="space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="preferred-currency"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Preferred currency
                    </label>
                    <select
                      id="preferred-currency"
                      name="preferredCurrency"
                      value={preferredCurrency}
                      onChange={(event) =>
                        setPreferredCurrency(event.target.value as "IDR" | "USD")
                      }
                      className={fieldClass}
                    >
                      <option value="IDR">IDR — Indonesian Rupiah</option>
                      <option value="USD">USD — US Dollar</option>
                    </select>
                  </div>
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      Language and formatting
                    </p>
                    <p className="mt-2 text-sm font-medium">English</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                      English is the currently supported interface language.
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-5 text-[var(--text-muted)]">
                  This preference only changes the default for new records. It
                  will not convert existing balances or change historical
                  transaction currencies.
                </p>
                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreferredCurrency(settings.preferredCurrency);
                        setFeedback(null);
                      }}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingSection === "preferences"}
                      className={primaryButton}
                    >
                      {savingSection === "preferences"
                        ? "Saving..."
                        : "Save preferences"}
                    </button>
                  </div>
                </div>
                {feedback?.section === "preferences" && (
                  <p
                    role={feedback.error ? "alert" : "status"}
                    className={`text-sm ${feedback.error ? "text-[var(--danger)]" : "text-[var(--success)]"}`}
                  >
                    {feedback.message}
                  </p>
                )}
              </form>
            </section>

            <section
              id="appearance"
              aria-labelledby="appearance-heading"
              className={sectionCard}
            >
              <div className="mb-6">
                <h3 id="appearance-heading" className="text-base font-semibold">
                  Appearance
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Keep MERQURY comfortable across your devices and lighting.
                </p>
              </div>
              <form
                onSubmit={(event) => saveSettings(event, "appearance")}
                className="space-y-5"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      ["dark", "Dark", "Quiet, low-light surfaces."],
                      ["light", "Light", "A crisp, bright workspace."],
                      ["system", "System", "Follow your device setting."],
                    ] as const
                  ).map(([value, label, detail]) => (
                    <label
                      key={value}
                      className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                        appearanceTheme === value
                          ? "border-[var(--primary)] bg-[var(--primary-subtle)]"
                          : "border-[var(--border)] hover:bg-[var(--surface-hover)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="appearanceTheme"
                        value={value}
                        checked={appearanceTheme === value}
                        onChange={() => setAppearanceTheme(value)}
                        className="mt-1 accent-[var(--primary)]"
                      />
                      <span>
                        <span className="block text-sm font-medium">{label}</span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--text-muted)]">
                          {detail}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAppearanceTheme(settings.appearanceTheme);
                        setFeedback(null);
                      }}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingSection === "appearance"}
                      className={primaryButton}
                    >
                      {savingSection === "appearance"
                        ? "Saving..."
                        : "Save appearance"}
                    </button>
                  </div>
                </div>
                {feedback?.section === "appearance" && (
                  <p
                    role={feedback.error ? "alert" : "status"}
                    className={`text-sm ${feedback.error ? "text-[var(--danger)]" : "text-[var(--success)]"}`}
                  >
                    {feedback.message}
                  </p>
                )}
              </form>
            </section>

            <section id="security" aria-labelledby="security-heading" className={sectionCard}>
              <div className="mb-6">
                <h3 id="security-heading" className="text-base font-semibold">
                  Security
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Change your password with a verified current password.
                </p>
              </div>
              <form
                ref={passwordFormRef}
                onSubmit={changePassword}
                className="space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="current-password"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Current password
                    </label>
                    <input
                      id="current-password"
                      name="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-password"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      New password
                    </label>
                    <input
                      id="new-password"
                      name="newPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Confirm new password
                    </label>
                    <input
                      id="confirm-new-password"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className={fieldClass}
                    />
                  </div>
                </div>
                {passwordError && (
                  <p role="alert" className="text-sm text-[var(--danger)]">
                    {passwordError}
                  </p>
                )}
                {passwordMessage && (
                  <p role="status" className="text-sm text-[var(--success)]">
                    {passwordMessage}
                  </p>
                )}
                <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-5">
                  <button
                    type="button"
                    onClick={clearPasswordForm}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className={secondaryButton}
                  >
                    {savingPassword ? "Updating password..." : "Update password"}
                  </button>
                </div>
              </form>
            </section>

            <section id="account" aria-labelledby="account-heading" className={sectionCard}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 id="account-heading" className="text-base font-semibold">
                    Account
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    Sign out of this MERQURY session.
                  </p>
                </div>
                <LogoutButton />
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
