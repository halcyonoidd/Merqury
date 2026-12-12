import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { BudgetList } from "@/components/budgets/budget-list";
import { PageLoading } from "@/components/layout/page-loading";

export const metadata = {
  title: "Budgets",
};

type Budget = {
  id: string;
  categoryId: string;
  month: string;
  amount: string;
  currency: string;
  spent: string;
  remaining: string;
  percentageUsed: number;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  };
};

type Category = {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
};

type Account = {
  currency: string;
};

async function BudgetsContent() {
  await io();
  const cookieStore = await cookies();
  const token = cookieStore.get("finora_access_token")?.value;
  if (!token) redirect("/login");

  const apiUrl = process.env.FINORA_API_URL;
  if (!apiUrl) throw new Error("FINORA_API_URL is not configured.");

  const month = new Date().toISOString().slice(0, 7);
  const headers = { Authorization: "Bearer " + token };
  const [
    budgetResponse,
    categoryResponse,
    accountResponse,
    archivedResponse,
    profileResponse,
  ] =
    await Promise.all([
      fetch(apiUrl + "/budgets?month=" + month, { headers, cache: "no-store" }),
      fetch(apiUrl + "/categories", { headers, cache: "no-store" }),
      fetch(apiUrl + "/accounts", { headers, cache: "no-store" }),
      fetch(apiUrl + "/accounts/archived", {
        headers,
        cache: "no-store",
      }),
      fetch(apiUrl + "/auth/me", { headers, cache: "no-store" }),
    ]);

  if (
    budgetResponse.status === 401 ||
    categoryResponse.status === 401 ||
    accountResponse.status === 401 ||
    archivedResponse.status === 401 ||
    profileResponse.status === 401
  ) {
    redirect("/login");
  }
  if (
    !budgetResponse.ok ||
    !categoryResponse.ok ||
    !accountResponse.ok ||
    !archivedResponse.ok ||
    !profileResponse.ok
  ) {
    throw new Error("Unable to load budgets and their form options.");
  }

  const [
    budgets,
    categories,
    accounts,
    archivedAccounts,
    profile,
  ] = await Promise.all([
    budgetResponse.json() as Promise<Budget[]>,
    categoryResponse.json() as Promise<Category[]>,
    accountResponse.json() as Promise<Account[]>,
    archivedResponse.json() as Promise<Account[]>,
    profileResponse.json() as Promise<{ preferredCurrency: string }>,
  ]);
  const currencies = Array.from(
    new Set(
      [...accounts, ...archivedAccounts]
        .map((account) => account.currency)
        .concat(profile.preferredCurrency)
        .filter((currency) => /^[A-Z]{3}$/.test(currency)),
    ),
  ).sort();

  return (
    <BudgetList
      budgets={budgets}
      categories={categories.filter((category) => category.type === "EXPENSE")}
      currencies={currencies.length > 0 ? currencies : ["IDR"]}
      initialMonth={month}
      preferredCurrency={profile.preferredCurrency}
    />
  );
}

export default function BudgetsPage() {
  return (
    <Suspense
      fallback={<PageLoading label="Loading budgets..." />}
    >
      <BudgetsContent />
    </Suspense>
  );
}
