
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PageLoading } from "@/components/layout/page-loading";

async function DashboardContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("finora_access_token")?.value;

  if (!token) {
    redirect("/login");
  }

  const apiUrl = process.env.FINORA_API_URL;

  if (!apiUrl) {
    throw new Error("FINORA_API_URL is not configured.");
  }

  const response = await fetch(`${apiUrl}/dashboard`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    throw new Error("Unable to load the MERQURY dashboard.");
  }

  const dashboardData = await response.json();

  return <DashboardView data={dashboardData} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<PageLoading label="Loading your financial overview..." />}
    >
      <DashboardContent />
    </Suspense>
  );
}
