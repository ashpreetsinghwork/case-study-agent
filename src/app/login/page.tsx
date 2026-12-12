import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-muted/30 px-4 py-20">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-[0_24px_60px_-28px_color-mix(in_oklch,var(--foreground),transparent_82%)] sm:p-10">
          <Link href="/" className="inline-flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="The Convergence" className="size-8" />
          </Link>

          <h1 className="mt-6 text-xl font-semibold tracking-tight text-foreground">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Invite-only. Enter the email address you were invited with.
          </p>

          <Suspense>
            <LoginForm />
          </Suspense>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Early beta: free, limited access to use, explore, and review. Expect things to change.
        </p>
      </div>
    </main>
  );
}
