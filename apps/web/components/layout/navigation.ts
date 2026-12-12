import {
  Archive,
  ArrowLeftRight,
  LayoutDashboard,
  Landmark,
  PiggyBank,
  Settings,
  Tags,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  label: string;
  href: string;
  active: string;
  icon: LucideIcon;
};

export const primaryNavigation: NavigationItem[] = [
  { label: "Overview", href: "/", active: "overview", icon: LayoutDashboard },
  {
    label: "Transactions",
    href: "/transactions",
    active: "transactions",
    icon: ArrowLeftRight,
  },
  { label: "Budgets", href: "/budgets", active: "budgets", icon: WalletCards },
  { label: "Savings Goals", href: "/goals", active: "goals", icon: PiggyBank },
  { label: "Accounts", href: "/accounts", active: "accounts", icon: Landmark },
  {
    label: "Archived Accounts",
    href: "/accounts/archived",
    active: "archived-accounts",
    icon: Archive,
  },
  { label: "Categories", href: "/categories", active: "categories", icon: Tags },
];

export const manageNavigation: NavigationItem[] = [
  { label: "Settings", href: "/settings", active: "settings", icon: Settings },
];
