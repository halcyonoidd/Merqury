import { LoaderCircle } from "lucide-react";

export function PageLoading({ label }: { label: string }) {
  return (
    <main className="flex min-h-[55vh] items-center justify-center px-6 py-12">
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-secondary)] shadow-sm"
      >
        <LoaderCircle
          size={16}
          aria-hidden="true"
          className="animate-spin text-[var(--primary)] motion-reduce:animate-none"
        />
        <span>{label}</span>
      </div>
    </main>
  );
}
