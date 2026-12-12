import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { AuthFrame } from "@/components/auth/auth-frame";
import { RegisterForm } from "./register-form";
import { getAuthenticatedUser } from "@/lib/authentication";
import Link from "next/link";
import { PageLoading } from "@/components/layout/page-loading";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your MERQURY account.",
};

async function RegisterPageContent() {
  await io();
  if (await getAuthenticatedUser()) redirect("/");

  return (
    <AuthFrame
      title="Create your account"
      description="A clearer view of your finances starts here."
      footer={
        <p className="text-center text-xs text-[var(--text-secondary)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[var(--primary)] transition hover:text-[var(--primary-hover)]"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthFrame>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={<PageLoading label="Loading registration..." />}
    >
      <RegisterPageContent />
    </Suspense>
  );
}
