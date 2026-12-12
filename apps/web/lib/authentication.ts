import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "finora_access_token";
const ACCESS_COOKIE_MAX_AGE = 15 * 60;
const PREFERENCE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const APPEARANCE_COOKIE = "finora_appearance_theme";
const CURRENCY_COOKIE = "finora_preferred_currency";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  preferredCurrency: string;
  locale: string | null;
  appearanceTheme: "dark" | "light" | "system";
  createdAt: string;
};

type AuthenticationResponse = {
  accessToken?: string;
  user?: AuthUser;
};

function messageFromResponse(data: unknown) {
  if (typeof data !== "object" || data === null || !("message" in data)) {
    return null;
  }

  const message = (data as { message?: unknown }).message;
  if (typeof message === "string") return message;
  if (
    Array.isArray(message) &&
    message.every((item) => typeof item === "string")
  ) {
    return message.join(", ");
  }
  return null;
}

export async function forwardAuthentication(
  request: NextRequest,
  endpoint: "/auth/login" | "/auth/register",
) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Enter valid account details." },
      { status: 400 },
    );
  }

  const apiUrl = process.env.FINORA_API_URL;
  if (!apiUrl) {
    return NextResponse.json(
      { message: "Authentication service is not configured." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(apiUrl.replace(/\/+$/, "") + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const status = response.status >= 500 ? 502 : response.status;
      const message =
        response.status >= 500
          ? "Authentication service is temporarily unavailable."
          : (messageFromResponse(data) ?? "Unable to complete authentication.");
      return NextResponse.json({ message }, { status });
    }

    const result = data as AuthenticationResponse | null;
    if (
      !result?.accessToken ||
      !result.user ||
      typeof result.user.id !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid authentication response." },
        { status: 502 },
      );
    }

    const responseWithSession = NextResponse.json({ user: result.user });
    responseWithSession.cookies.set(ACCESS_COOKIE, result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_COOKIE_MAX_AGE,
    });
    if (isAppearanceTheme(result.user.appearanceTheme)) {
      responseWithSession.cookies.set(
        APPEARANCE_COOKIE,
        result.user.appearanceTheme,
        preferenceCookieOptions(),
      );
    }
    if (isPreferredCurrency(result.user.preferredCurrency)) {
      responseWithSession.cookies.set(
        CURRENCY_COOKIE,
        result.user.preferredCurrency,
        preferenceCookieOptions(),
      );
    }
    responseWithSession.headers.set("Cache-Control", "no-store");
    return responseWithSession;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the authentication service." },
      { status: 503 },
    );
  }
}

export function isAppearanceTheme(
  value: unknown,
): value is "dark" | "light" | "system" {
  return value === "dark" || value === "light" || value === "system";
}

export function isPreferredCurrency(value: unknown): value is "IDR" | "USD" {
  return value === "IDR" || value === "USD";
}

export function preferenceCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: PREFERENCE_COOKIE_MAX_AGE,
  };
}

export async function getAuthenticatedUser() {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const apiUrl = process.env.FINORA_API_URL;
  if (!token || !apiUrl) return null;

  try {
    const response = await fetch(apiUrl.replace(/\/+$/, "") + "/auth/me", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
    });
    if (!response.ok) return null;

    const user: unknown = await response.json();
    if (
      typeof user !== "object" ||
      user === null ||
      !("id" in user) ||
      typeof user.id !== "string"
    ) {
      return null;
    }
    return user as AuthUser;
  } catch {
    return null;
  }
}
