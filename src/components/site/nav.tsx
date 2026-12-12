"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CaretDown, Folders, Key, List, SignOut, X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/auth/avatar";
import { createClient } from "@/lib/supabase/client";
import { NewBadge } from "@/components/site/new-badge";

// The three things Convergence actually offers — real routes, not same-page
// anchors, since this nav is shared across "/" and "/score".
const LINKS = [
  { href: "/", label: "Portfolio Generator" },
  { href: "/score", label: "Score" },
  { href: "/mcp", label: "MCP", badge: true },
];

export function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Rendered on both public pages and authenticated app pages, so this
  // has to work for both signed-in and signed-out visitors — hence
  // checking the session client-side instead of assuming one exists.
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    await createClient().auth.signOut();
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center">
          <img src="/logo.png" alt="The Convergence" className="size-8" />
        </Link>

        {/* Absolutely centered, not a flex sibling — with justify-between,
            equal gaps either side of this item only look centered if the
            logo and CTA button happen to be the same width, which they
            aren't (the CTA is much wider), so it drifted left. */}
        <nav className="hidden items-center gap-8 lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-1.5 text-sm transition-colors hover:text-foreground ${
                pathname === link.href
                  ? "text-foreground underline underline-offset-4"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
              {link.badge && <NewBadge />}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center lg:flex">
          {email ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Avatar email={email} />
                  <CaretDown size={12} className="text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                  {email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/projects">
                    <Folders size={14} />
                    My case studies
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/account/api-keys">
                    <Key size={14} />
                    API keys
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={handleSignOut}>
                  <SignOut size={14} />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild className="h-9 px-4">
              <Link href="/new">Start your case study</Link>
            </Button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-foreground lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <List size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border px-4 pb-6 lg:hidden">
          <nav className="flex flex-col gap-4 pt-4">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-1.5 text-sm hover:text-foreground ${
                  pathname === link.href
                    ? "text-foreground underline underline-offset-4"
                    : "text-muted-foreground"
                }`}
              >
                {link.label}
                {link.badge && <NewBadge />}
              </Link>
            ))}
          </nav>
          {email ? (
            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
              <span className="flex min-w-0 items-center gap-2 px-1 pb-1">
                <Avatar email={email} />
                <span className="truncate text-sm text-foreground">{email}</span>
              </span>
              <Button asChild variant="outline" className="h-9 w-full justify-start">
                <Link href="/projects" onClick={() => setOpen(false)}>
                  <Folders size={14} />
                  My case studies
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-9 w-full justify-start">
                <Link href="/account/api-keys" onClick={() => setOpen(false)}>
                  <Key size={14} />
                  API keys
                </Link>
              </Button>
              <Button variant="ghost" className="h-9 w-full justify-start" onClick={handleSignOut}>
                <SignOut size={14} />
                Logout
              </Button>
            </div>
          ) : (
            <Button asChild className="mt-4 h-9 w-full">
              <Link href="/new">Start your case study</Link>
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
