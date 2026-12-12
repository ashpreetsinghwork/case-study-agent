import { Nav } from "@/components/site/nav";
import { Hero } from "@/components/site/hero";
import { Capabilities } from "@/components/site/capabilities";
import { CommunityBanner } from "@/components/site/community-banner";
import { Pipeline } from "@/components/site/pipeline";
import { Offerings } from "@/components/site/offerings";
import { AgentDemo } from "@/components/site/agent-demo";
import { Review } from "@/components/site/review";
import { Footer } from "@/components/site/footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Capabilities />
        <section className="px-4 py-16 sm:px-6">
          <CommunityBanner size="full" source="homepage" />
        </section>
        <Pipeline />
        <Offerings />
        <AgentDemo />
        <Review />
      </main>
      <Footer />
    </>
  );
}
