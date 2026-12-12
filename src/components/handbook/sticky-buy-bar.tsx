"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";

// Appears once the hero (and its own in-hero buy button) scrolls out of
// view, so the CTA is never shown twice on screen at once.
export function StickyBuyBar({
  heroRef,
  buyHref,
}: {
  heroRef: RefObject<HTMLDivElement | null>;
  buyHref: string;
}) {
  const [visible, setVisible] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    observerRef.current = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: "0px 0px -90% 0px",
    });
    observerRef.current.observe(hero);

    return () => observerRef.current?.disconnect();
  }, [heroRef]);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/90 backdrop-blur-md transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <span className="truncate text-sm font-medium text-foreground">AI for Designers</span>
        <div className="flex shrink-0 items-center gap-4">
          <span className="text-sm font-semibold text-foreground">₹399</span>
          <Button asChild size="sm">
            <a href={buyHref} target="_blank" rel="noopener noreferrer">
              Buy now
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
