import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import {
  SettingsPanel,
  type UserSettings,
} from "@/components/settings/settings-panel";
import { PageLoading } from "@/components/layout/page-loading";

export const metadata = {
  title: "Settings",
};

async function SettingsContent() {
  await io();
  const token = (await cookies()).get("finora_access_token")?.value;
  if (!token) redirect("/login");

  const apiUrl = process.env.FINORA_API_URL;
  if (!apiUrl) throw new Error("FINORA_API_URL is not configured.");

  const response = await fetch(apiUrl.replace(/\/+$/, "") + "/settings", {
    headers: { Authorization: "Bearer " + token },
    cache: "no-store",
  });

  if (response.status === 401) redirect("/login");
  if (!response.ok) throw new Error("Unable to load your settings.");

  const settings = (await response.json()) as UserSettings;
  return <SettingsPanel initialSettings={settings} />;
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={<PageLoading label="Loading your settings..." />}
    >
      <SettingsContent />
    </Suspense>
  );
}
