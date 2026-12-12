import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { SavingsGoals } from "@/components/goals/savings-goals";
import { PageLoading } from "@/components/layout/page-loading";

export const metadata = { title: "Savings Goals" };

export type SavingsGoal = {
  id: string;
  name: string;
  description: string | null;
  targetAmount: string;
  currentAmount: string;
  remainingAmount: string;
  excessAmount: string;
  currency: string;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  targetDate: string | null;
  progressPercentage: number;
  contributionCount: number;
  createdAt: string;
  updatedAt: string;
};

async function GoalsContent() {
  await io();
  const token = (await cookies()).get("finora_access_token")?.value;
  if (!token) redirect("/login");

  const apiUrl = process.env.FINORA_API_URL;
  if (!apiUrl) throw new Error("FINORA_API_URL is not configured.");

  const headers = { Authorization: "Bearer " + token };
  const [response, profileResponse] = await Promise.all([
    fetch(apiUrl + "/savings-goals", { headers, cache: "no-store" }),
    fetch(apiUrl + "/auth/me", { headers, cache: "no-store" }),
  ]);
  if (response.status === 401 || profileResponse.status === 401) {
    redirect("/login");
  }
  if (!response.ok || !profileResponse.ok) {
    throw new Error("Unable to load savings goals.");
  }

  const [goals, profile] = await Promise.all([
    response.json() as Promise<SavingsGoal[]>,
    profileResponse.json() as Promise<{ preferredCurrency: "IDR" | "USD" }>,
  ]);
  return (
    <SavingsGoals
      initialGoals={goals}
      preferredCurrency={profile.preferredCurrency}
    />
  );
}

export default function GoalsPage() {
  return (
    <Suspense
      fallback={<PageLoading label="Loading savings goals..." />}
    >
      <GoalsContent />
    </Suspense>
  );
}
