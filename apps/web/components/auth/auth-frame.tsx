import type { ReactNode } from "react";
import { BrandLockup } from "@/components/brand/brand-lockup";

export function AuthFrame({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-6 sm:py-12">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 sm:mb-10">
          <BrandLockup />
          <p className="mt-5 text-sm font-medium text-[var(--text-primary)]">
            Your money, in perspective.
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            A smarter way to understand, manage, and plan your finances.
          </p>
        </div>

        <section className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7">
          <h1 className="text-xl font-semibold tracking-[-0.5px]">{title}</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {description}
          </p>
          <div className="mt-7">{children}</div>
          <div className="mt-6 border-t border-[var(--border)] pt-5">
            {footer}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
          Financial clarity for everyday decisions.
        </p>
      </div>
    </main>
  );
}
