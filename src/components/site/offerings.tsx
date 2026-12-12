import { ChartBar, CheckCircle, Timer, ListChecks, BookOpen, Clock } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/site/reveal";
import { ScorePreview } from "@/components/site/capabilities";
import { ScorecardPreview, DesignBookPreview } from "@/components/site/stage-previews";

const H2 = "text-4xl font-semibold tracking-tight text-foreground sm:text-5xl";
const H3 = "text-3xl font-semibold tracking-tight text-foreground sm:text-4xl";

const OFFERINGS = [
  {
    name: "Scorecard",
    heading: "Every case study ships with its own scorecard",
    bullets: [
      { icon: ChartBar, t: "Four hiring-panel lenses", d: "Scored automatically after every draft." },
      { icon: CheckCircle, t: "Nothing to set up", d: "Runs as part of the same generation pipeline." },
    ],
    preview: <ScorecardPreview />,
  },
  {
    name: "Score",
    heading: "Score it yourself, anytime",
    bullets: [
      { icon: Timer, t: "90 seconds", d: "No upload, no account — just a quick self-check." },
      { icon: ListChecks, t: "Same six themes", d: "Identical weighting to the full review." },
    ],
    preview: <ScorePreview />,
  },
  {
    name: "Design Book",
    heading: "A reference for what actually works",
    bullets: [
      { icon: BookOpen, t: "Real portfolio patterns", d: "Indexed by the same lenses we score against." },
      { icon: Clock, t: "Coming next", d: "The page we're building right after this one." },
    ],
    preview: <DesignBookPreview />,
  },
];

export function Offerings() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <Reveal className="text-center">
        <h2 className={H2}>What comes with it</h2>
        <p className="mx-auto mt-3 max-w-[52ch] text-pretty text-muted-foreground">
          Generation is one piece. The scorecard, the self-check, and the
          reference library all come from the same rubric.
        </p>
      </Reveal>

      <div className="mt-24 flex flex-col gap-32 sm:gap-40">
        {OFFERINGS.map((item, i) => (
          <Reveal key={item.name}>
            <div className="grid items-center gap-12 sm:grid-cols-[1fr_auto] sm:gap-16">
              <div className={i % 2 === 1 ? "sm:order-2" : ""}>
                <h3 className={H3}>{item.heading}</h3>
                <dl className="mt-8 space-y-6">
                  {item.bullets.map((bullet) => (
                    <div key={bullet.t} className="flex gap-4">
                      <bullet.icon size={26} weight="light" className="mt-0.5 shrink-0 text-muted-foreground" />
                      <div>
                        <dt className="text-lg font-medium text-foreground">{bullet.t}</dt>
                        <dd className="mt-1 text-muted-foreground">{bullet.d}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
              <div className={`aspect-[3/2] w-full sm:w-[26rem] md:w-[30rem] ${i % 2 === 1 ? "sm:order-1" : ""}`}>
                {item.preview}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
