
import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

type AppShellProps = {
  children: ReactNode;
  title: string;
  description?: string;
  currentPage?: string;
};

export function AppShell({
  children,
  title,
  description,
  currentPage = "overview",
}: AppShellProps) {
  return (
    <div className="flex h-dvh min-h-0 w-full overflow-hidden bg-[var(--background)]">
      <Sidebar currentPage={currentPage} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          title={title}
          description={description}
          currentPage={currentPage}
        />

        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
