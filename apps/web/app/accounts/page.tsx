
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";

import { AccountList } from "@/components/accounts/account-list";
import { PageLoading } from "@/components/layout/page-loading";

type Account = {
  id: string;
  name: string;
  type: string;
  currency: string;
  initialBalance: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

type AccountBalance = {
  accountId: string;
  accountName: string;
  currency: string;
  initialBalance: string;
  totalIncome: string;
  totalExpense: string;
  totalTransferOut: string;
  totalTransferIn: string;
  balance: string;
};

async function AccountsContent() {
  await io();
  
  const cookieStore = await cookies();
  const token = cookieStore.get("finora_access_token")?.value;

  if (!token) {
    redirect("/login");
  }

  const apiUrl = process.env.FINORA_API_URL;

  if (!apiUrl) {
    throw new Error("FINORA_API_URL is not configured.");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [accountResponse, profileResponse] = await Promise.all([
    fetch(`${apiUrl}/accounts`, { headers, cache: "no-store" }),
    fetch(`${apiUrl}/auth/me`, { headers, cache: "no-store" }),
  ]);

  if (accountResponse.status === 401 || profileResponse.status === 401) {
    redirect("/login");
  }

  if (!accountResponse.ok || !profileResponse.ok) {
    throw new Error("Unable to load accounts.");
  }

  const [accounts, profile] = await Promise.all([
    accountResponse.json() as Promise<Account[]>,
    profileResponse.json() as Promise<{ preferredCurrency: "IDR" | "USD" }>,
  ]);

  const balanceResponses = await Promise.all(
    accounts.map((account) =>
      fetch(
        `${apiUrl}/transactions/account/${encodeURIComponent(account.id)}/balance`,
        {
          headers,
          cache: "no-store",
        },
      ),
    ),
  );

  if (balanceResponses.some((response) => response.status === 401)) {
    redirect("/login");
  }

  if (balanceResponses.some((response) => !response.ok)) {
    throw new Error("Unable to load account balances.");
  }

  const balances: AccountBalance[] = await Promise.all(
    balanceResponses.map((response) => response.json()),
  );

  const balanceMap = new Map(
    balances.map((balance) => [balance.accountId, balance]),
  );

  const accountsWithBalances = accounts.map((account) => ({
    ...account,
    balance: balanceMap.get(account.id)?.balance ?? account.initialBalance,
  }));

  return (
    <AccountList
      key={accountsWithBalances
        .map((account) =>
          [account.id, account.updatedAt, account.balance].join(":"),
        )
        .join("|")}
      accounts={accountsWithBalances}
      preferredCurrency={profile.preferredCurrency}
    />
  );
}

export default function AccountsPage() {
  return (
    <Suspense
      fallback={<PageLoading label="Loading accounts..." />}
    >
      <AccountsContent />
    </Suspense>
  );
}
