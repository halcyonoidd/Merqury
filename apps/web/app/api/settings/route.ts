import { NextRequest } from "next/server";
import { proxyFinanceApi } from "@/lib/finance-api-proxy";
import {
  isAppearanceTheme,
  isPreferredCurrency,
  preferenceCookieOptions,
} from "@/lib/authentication";

export async function GET(request: NextRequest) {
  return proxyFinanceApi(request, "/settings");
}

export async function PATCH(request: NextRequest) {
  const body: unknown = await request
    .clone()
    .json()
    .catch(() => null);
  const response = await proxyFinanceApi(request, "/settings");

  if (response.ok && typeof body === "object" && body !== null) {
    const preferences = body as {
      appearanceTheme?: unknown;
      preferredCurrency?: unknown;
    };

    if (isAppearanceTheme(preferences.appearanceTheme)) {
      response.cookies.set(
        "finora_appearance_theme",
        preferences.appearanceTheme,
        preferenceCookieOptions(),
      );
    }
    if (isPreferredCurrency(preferences.preferredCurrency)) {
      response.cookies.set(
        "finora_preferred_currency",
        preferences.preferredCurrency,
        preferenceCookieOptions(),
      );
    }
  }

  response.headers.set("Cache-Control", "no-store");
  return response;
}
