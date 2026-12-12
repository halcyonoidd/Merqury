import { LogoutButton } from "./logout-button";
import { MobileNavigation } from "./mobile-navigation";

type HeaderProps = {
  title: string;
  description?: string;
  currentPage?: string;
};

export function Header({
  title,
  description,
  currentPage = "overview",
}: HeaderProps) {
  return (
    <header className="z-20 flex min-h-[68px] shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--background)]/95 px-4 backdrop-blur sm:min-h-[72px] sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <MobileNavigation currentPage={currentPage} />
        <div className="min-w-0">
          <h1 className="truncate text-[16px] font-semibold tracking-[-0.35px] text-[var(--text-primary)] sm:text-[17px]">
            {title}
          </h1>

          {description && (
            <p className="mt-0.5 hidden max-w-[65vw] truncate text-xs text-[var(--text-muted)] sm:block">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <span className="hidden text-xs text-[var(--text-muted)] sm:block">
          Personal Finance
        </span>
        <LogoutButton />
      </div>
    </header>
  );
}
