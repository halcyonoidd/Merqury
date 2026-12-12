import Link from "next/link";
import { primaryNavigation, manageNavigation } from "./navigation";

function NavigationLinks({
  currentPage,
  items,
}: {
  currentPage: string;
  items: typeof primaryNavigation;
}) {
  return (
    <nav className="space-y-1" aria-label="Workspace navigation">
      {items.map((item) => {
        const isActive = item.active === currentPage;
        const Icon = item.icon;

        return (
          <Link
            key={item.active}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] font-medium transition-colors focus-visible:outline-offset-2 ${
              isActive
                ? "border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-primary)] shadow-sm"
                : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
              className={
                isActive
                  ? "text-[var(--primary)]"
                  : "text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-secondary)]"
              }
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({ currentPage = "overview" }: { currentPage?: string }) {
  return (
    <aside className="hidden h-dvh w-[248px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--sidebar)] lg:flex">
      <div className="flex h-[76px] shrink-0 items-center border-b border-[var(--border)] px-7">
        <Link href="/" className="text-[19px] font-semibold tracking-[-0.7px]">
          finora<span className="text-[var(--primary)]">.</span>
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-6">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[var(--text-muted)]">
          Workspace
        </p>
        <NavigationLinks currentPage={currentPage} items={primaryNavigation} />

        <p className="mb-3 mt-9 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[var(--text-muted)]">
          Manage
        </p>
        <NavigationLinks currentPage={currentPage} items={manageNavigation} />
      </div>

      <div className="shrink-0 border-t border-[var(--border)] px-6 py-5">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Personal Workspace
        </p>
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
          Finora Personal
        </p>
      </div>
    </aside>
  );
}
