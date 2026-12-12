"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Real spreads from the PDF (public/ai-for-designers-illustrated-dm-sans.pdf),
// rasterized via pdftoppm — this is the actual book, not a placeholder, so
// each leaf shows real recto/verso content rather than a blank reverse.
const LEAVES = [
  { front: "/handbook/page-02.jpg", back: "/handbook/page-03.jpg" },
  { front: "/handbook/page-04.jpg", back: "/handbook/page-05.jpg" },
  { front: "/handbook/page-06.jpg", back: "/handbook/page-07.jpg" },
  { front: "/handbook/page-08.jpg", back: "/handbook/page-09.jpg" },
];

const COVER_PURPLE = "#5703bd";

function GlossSheen() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 mix-blend-overlay"
      style={{
        background:
          "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.4) 36%, rgba(255,255,255,0.05) 48%, transparent 62%)",
      }}
    />
  );
}

// One book, fixed to the viewport, driven by a single scrubbed timeline
// bound to `sceneRef` (the hero text plus a scroll spacer in
// HandbookContent) — it starts small next to the hero text, travels to
// center and grows, opens, flips through real pages, closes, then fades,
// clearing the way for the plain-text sections that follow. A single
// continuous element, not a handoff between two separate book instances.
export function BookScene({ sceneRef }: { sceneRef: RefObject<HTMLDivElement | null> }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const swayRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const leafRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const trigger = sceneRef.current;
    const wrapper = wrapperRef.current;
    const sway = swayRef.current;
    const caption = captionRef.current;
    const cover = coverRef.current;
    const leaves = leafRefs.current.filter((l): l is HTMLDivElement => !!l);
    if (!trigger || !wrapper || !sway || !caption || !cover) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!window.matchMedia("(min-width: 1024px)").matches) return; // desktop only — mobile gets the static hero cover

    const ctx = gsap.context(() => {
      if (!reduced) {
        // A gentle continuous float, independent of scroll — layered on
        // top of the scroll-driven position/rotation below.
        gsap.to(sway, {
          rotateY: "+=6",
          rotateX: "+=2",
          duration: 3.2,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
      }

      gsap.set(wrapper, { xPercent: -50, yPercent: -50, x: "30vw", y: "-6vh", scale: 0.55 });
      gsap.set(caption, { opacity: 0 });

      if (reduced) return;

      const tl = gsap.timeline({ paused: true });

      // Travel from the hero's right side to center, growing as it goes.
      tl.to(wrapper, { x: 0, y: 0, scale: 1, duration: 3, ease: "power2.inOut" });
      tl.addLabel("arrived");
      tl.to(caption, { opacity: 1, duration: 0.4, ease: "none" }, "arrived-=0.3");
      // The spine (the open/flip pivot) sits at the wrapper's own left
      // edge, not its center — so a book centered while *closed* opens
      // off-center to the left. Shifting the centering anchor itself
      // (xPercent, not x) from -50 to 0 moves that left edge to viewport
      // center for exactly the open/flip span, then back for the close.
      tl.to(wrapper, { xPercent: 0, duration: 1.2, ease: "none" }, "arrived");
      // Open.
      tl.to(cover, { rotateY: -155, duration: 1.2, ease: "none" }, "arrived");
      // Flip each real leaf in turn.
      leaves.forEach((leaf) => {
        tl.to(leaf, { rotateY: -165, duration: 1.2, ease: "none" });
      });
      tl.addLabel("startClosing");
      // Flip back and close.
      tl.to([...leaves].reverse(), { rotateY: 0, duration: 0.8, stagger: 0.2, ease: "none" }, "startClosing");
      tl.to(cover, { rotateY: 0, duration: 1.2, ease: "none" }, "startClosing+=0.7");
      tl.to(wrapper, { xPercent: -50, duration: 1.2, ease: "none" }, "startClosing");
      tl.addLabel("closing", "startClosing+=1.2");
      // Fade out together so the scene clears before the plain-text
      // sections that follow — no 3D book past this point on the page.
      tl.to([wrapper, caption], { opacity: 0, duration: 0.5, ease: "none" }, "closing+=0.1");

      // Drive the timeline's progress from scroll manually, as a ratchet:
      // progress only ever increases. Scrubbing it to scroll position
      // directly (in both directions) made scrolling back up — even a
      // little, to re-read something — visibly rewind the whole open/flip
      // sequence, which read as broken rather than intentional. Once
      // you've scrolled far enough to see it play, it stays played.
      ScrollTrigger.create({
        trigger,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (self.progress > tl.progress()) tl.progress(self.progress);
        },
        onRefresh: (self) => {
          if (self.progress > tl.progress()) tl.progress(self.progress);
        },
      });
    }, trigger);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === trigger) t.kill();
      });
    };
  }, [sceneRef]);

  return (
    <>
      <div
        ref={captionRef}
        className="pointer-events-none fixed top-[18%] left-1/2 z-30 hidden w-full max-w-md -translate-x-1/2 text-center lg:block"
      >
        <h2 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Flip through it
        </h2>
        <p className="mt-2 text-muted-foreground">The real pages — not a mockup.</p>
      </div>

      <div
        ref={wrapperRef}
        className="pointer-events-none fixed top-1/2 left-1/2 z-30 hidden w-80 [perspective:2200px] sm:w-96 md:w-[28rem] lg:block"
      >
        <div ref={swayRef} className="relative aspect-[800/1035] [transform-style:preserve-3d]">
          <div className="absolute inset-0 rounded-r-xl rounded-l-sm" style={{ backgroundColor: COVER_PURPLE }} />

          {LEAVES.map((leaf, i) => (
            <div
              key={leaf.front}
              ref={(el) => {
                leafRefs.current[i] = el;
              }}
              className="absolute inset-y-1 left-0 right-1 origin-left [transform-style:preserve-3d]"
              style={{ transform: `translateZ(${(LEAVES.length - i) * 0.7}px)` }}
            >
              <div className="absolute inset-0 overflow-hidden rounded-r-lg bg-[#faf9f6] [backface-visibility:hidden]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={leaf.front} alt="" className="h-full w-full object-cover object-top" />
              </div>
              <div className="absolute inset-0 overflow-hidden rounded-r-lg bg-[#faf9f6] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={leaf.back} alt="" className="h-full w-full object-cover object-top" />
              </div>
            </div>
          ))}

          <div
            ref={coverRef}
            className="absolute inset-0 origin-left [transform-style:preserve-3d] shadow-[0_40px_90px_-30px_rgba(40,10,120,0.5)]"
            style={{ transform: `translateZ(${(LEAVES.length + 1) * 0.7}px)` }}
          >
            <div className="absolute inset-0 overflow-hidden rounded-r-xl rounded-l-sm [backface-visibility:hidden]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/handbook/cover.jpg" alt="AI for Designers — book cover" className="h-full w-full object-cover" />
              <GlossSheen />
            </div>
            <div
              className="absolute inset-0 rounded-r-xl rounded-l-sm [backface-visibility:hidden] [transform:rotateY(180deg)]"
              style={{ backgroundColor: "#f3f1fb" }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
