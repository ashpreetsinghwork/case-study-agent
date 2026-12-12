"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { BookScene } from "@/components/handbook/book-scene";
import { Benefits } from "@/components/handbook/benefits";
import { StickyBuyBar } from "@/components/handbook/sticky-buy-bar";

// ponytail: placeholder checkout link — swap for a real Razorpay Payment
// Link / Stripe Checkout URL once one exists. No backend needed either way.
const BUY_HREF = "https://pages.razorpay.com/ai-for-designers";

export function HandbookContent() {
  const heroRef = useRef<HTMLDivElement>(null);
  // Spans the hero text plus a scroll spacer below it — BookScene's single
  // timeline is bound to this whole range, so the same book travels
  // continuously from "next to the hero text" to centered-and-open as this
  // range scrolls by, then fades before the plain-text sections that follow.
  const sceneRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={sceneRef} className="relative">
        <div ref={heroRef} className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="flex max-w-xl flex-col gap-5">
            <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground">
              A CONVERGENCE HANDBOOK
            </span>
            <h1 className="text-5xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl">
              AI for Designers
            </h1>
            <p className="text-lg text-muted-foreground">From first principles to practical workflows.</p>
            <p className="text-sm text-muted-foreground">48 pages · 5 chapters · one practice project</p>
            <span className="text-sm text-muted-foreground">Ashpreet Singh &amp; Tuhina Dargan</span>

            <div className="mt-2 flex items-center gap-4">
              <Button asChild size="lg" className="h-11 px-6 text-base">
                <a href={BUY_HREF} target="_blank" rel="noopener noreferrer">
                  Buy now — ₹399
                </a>
              </Button>
              <span className="text-sm text-muted-foreground">PDF · instant download</span>
            </div>
          </div>

          {/* Mobile: no scroll choreography, just the real cover, static. */}
          <div className="relative mx-auto mt-10 w-full max-w-xs sm:max-w-sm lg:hidden">
            <div className="animate-book-sway">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/handbook/cover.jpg"
                alt="AI for Designers — book cover"
                className="w-full rounded-lg shadow-[0_40px_90px_-30px_rgba(40,10,120,0.45)]"
              />
            </div>
          </div>
        </div>

        {/* Scroll room for the desktop book scene (fixed-position, so it
            contributes no layout height itself) to travel to center and
            flip through — scoped to just this hero-to-flip transition, not
            the whole page. */}
        <div className="hidden lg:block lg:h-[300vh]" />

        <BookScene sceneRef={sceneRef} />
      </div>

      <Benefits />

      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <Reveal className="flex flex-col items-center gap-5">
          <h2 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Get the handbook
          </h2>
          <p className="text-muted-foreground">₹399 · PDF · instant download, no account needed</p>
          <Button asChild size="lg" className="h-11 px-6 text-base">
            <a href={BUY_HREF} target="_blank" rel="noopener noreferrer">
              Buy now — ₹399
            </a>
          </Button>
        </Reveal>
      </section>

      <StickyBuyBar heroRef={heroRef} buyHref={BUY_HREF} />
    </>
  );
}
