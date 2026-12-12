import type { Metadata } from "next";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/footer";
import { HandbookContent } from "@/components/handbook/handbook-content";

export const metadata: Metadata = {
  title: "AI for Designers — The Handbook",
  description: "A 48-page handbook on where AI genuinely improves design work, and which judgments stay human.",
};

export default function HandbookPage() {
  return (
    <>
      <Nav />
      <main className="pb-16">
        <HandbookContent />
      </main>
      <Footer />
    </>
  );
}
