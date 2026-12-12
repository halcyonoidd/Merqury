"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { manageNavigation, primaryNavigation } from "./navigation";
import { BrandLockup } from "@/components/brand/brand-lockup";

export function MobileNavigation({ currentPage }: { currentPage: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const portalRoot = typeof document === "undefined" ? null : document.body;

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  const items = [...primaryNavigation, ...manageNavigation];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation-dialog"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] lg:hidden"
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      {isOpen &&
        portalRoot &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] bg-black/55 p-3 backdrop-blur-[2px] lg:hidden"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeMenu();
            }}
          >
            <div
              ref={dialogRef}
              id="mobile-navigation-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="MERQURY navigation"
              className="flex h-full max-h-[calc(100dvh-1.5rem)] min-h-0 w-full max-w-[320px] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--sidebar)] shadow-2xl"
            >
              <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[var(--border)] px-5">
                <Link href="/" onClick={closeMenu} aria-label="MERQURY home">
                  <BrandLockup />
                </Link>
                <button
                  ref={closeRef}
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={closeMenu}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
              <nav
                aria-label="Workspace navigation"
                className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-5"
              >
                <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[var(--text-muted)]">
                  Workspace
                </p>
                {items.map((item, index) => {
                  const Icon = item.icon;
                  const active = item.active === currentPage;
                  const isManageItem = index >= primaryNavigation.length;

                  return (
                    <div key={item.active}>
                      {isManageItem && (
                        <p className="mb-3 mt-8 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[var(--text-muted)]">
                          Manage
                        </p>
                      )}
                      <Link
                        href={item.href}
                        onClick={closeMenu}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] font-medium transition-colors ${
                          active
                            ? "border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-primary)]"
                            : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <Icon size={16} aria-hidden="true" />
                        {item.label}
                      </Link>
                    </div>
                  );
                })}
              </nav>
              <div className="shrink-0 border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--text-muted)]">
                Personal Workspace
              </div>
            </div>
          </div>,
          portalRoot,
        )}
    </>
  );
}
