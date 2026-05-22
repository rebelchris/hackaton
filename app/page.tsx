import Link from "next/link";
import { ArrowRight, Sparkles, TrendingUp, GitCompare, Clock } from "lucide-react";
import { AnimatedTimelineBg } from "@/components/animated-timeline-bg";
import { FloatingCards } from "@/components/floating-cards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SUGGESTED_TOPICS, FEATURED_STORIES } from "@/lib/topics";
import type { FeaturedStory } from "@/lib/topics";
import { slugify } from "@/lib/utils";

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/[0.05]">
        <AnimatedTimelineBg />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 pb-24 pt-16 lg:grid-cols-12 lg:gap-8 lg:pb-32 lg:pt-24">
          <div className="lg:col-span-7">
            <Badge className="mb-6 border-accent/30 bg-accent/10 text-accent">
              <Sparkles className="h-3 w-3" />
              Built on the daily.dev API
            </Badge>

            <h1 className="text-5xl sm:text-6xl lg:text-[5.5rem] font-semibold leading-[1.02] tracking-tight">
              <span className="text-gradient">Explore the evolution</span>
              <br />
              <span className="text-gradient-accent">of developer trends.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg text-ink-muted leading-relaxed">
              See how technologies rise, fall, and reshape the industry. Pick a topic — get a
              data-driven timeline, milestones, sentiment shifts, and predictions, sourced from
              millions of developers reading on daily.dev.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <Button asChild size="lg" variant="primary" className="text-base font-semibold">
                <Link href="/explore">
                  Start exploring
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-base">
                <Link href="/timeline/ai-agents">
                  <Sparkles className="h-4 w-4 shrink-0 text-accent" />
                  The Rise of AI Agents
                </Link>
              </Button>
              <Button asChild size="lg" variant="subtle" className="text-base">
                <Link href="/capsule/2021">
                  <Clock className="h-4 w-4 shrink-0" />
                  Time capsule
                </Link>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest text-ink-dim">Try</span>
              {SUGGESTED_TOPICS.slice(0, 6).map((t) => (
                <Link
                  key={t.label}
                  href={`/timeline/${slugify(t.label)}`}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-ink-muted hover:text-ink hover:border-white/25 hover:bg-white/[0.06] transition"
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <FloatingCards />
          </div>
        </div>
      </section>

      <FeaturedStoriesSection />
      <HowItWorksSection />
      <FooterSection />
    </>
  );
}

function FeaturedStoriesSection() {
  return (
    <section className="relative border-b border-white/[0.05] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <Badge><TrendingUp className="h-3 w-3" /> Featured stories</Badge>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-gradient">
              The stories that shaped modern dev
            </h2>
          </div>
          <Link
            href="/explore"
            className="hidden sm:flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
          >
            See all topics <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_STORIES.map((s, i) => (
            <FeaturedStoryCard key={s.title} story={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedStoryCard({ story, index }: { story: FeaturedStory; index: number }) {
  const modeLabel =
    story.mode === "compare" ? "Compare mode" :
    story.mode === "capsule" ? "Time capsule" :
    "Timeline";
  return (
    <Link
      href={story.href}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-bg-card/80 p-6 backdrop-blur-xl transition hover:border-white/15 hover:-translate-y-0.5"
    >
      <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-accent/20 via-accent-cyan/20 to-transparent blur-2xl opacity-60 transition group-hover:opacity-100" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="text-[11px] uppercase tracking-widest text-ink-dim">Story {String(index + 1).padStart(2, "0")}</div>
          <span
            className={
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider " +
              (story.mode === "compare"
                ? "border-accent-pink/30 bg-accent-pink/10 text-accent-pink"
                : story.mode === "capsule"
                ? "border-accent-amber/30 bg-accent-amber/10 text-accent-amber"
                : "border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan")
            }
          >
            {modeLabel}
          </span>
        </div>
        <div className="mt-3 text-xl font-semibold leading-snug text-ink">{story.title}</div>
        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs text-ink-muted">{story.caption}</span>
          <ArrowRight className="h-4 w-4 text-ink-dim transition group-hover:translate-x-1 group-hover:text-ink" />
        </div>
      </div>
    </Link>
  );
}

function HowItWorksSection() {
  const steps = [
    { icon: <TrendingUp className="h-4 w-4" />, title: "Pick a topic", body: "Search or browse trending technologies. Get a live snapshot from the daily.dev archive." },
    { icon: <Sparkles className="h-4 w-4" />, title: "See the story", body: "Volume curves, sentiment shifts, breakout moments, and the adjacent tech pulled into the conversation." },
    { icon: <GitCompare className="h-4 w-4" />, title: "Compare or capsule", body: "Pit two technologies against each other or step into any year and feel the era." },
  ];
  return (
    <section className="relative border-b border-white/[0.05] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <Badge><Sparkles className="h-3 w-3" /> How it works</Badge>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-gradient">Data storytelling, automatically</h2>
        <p className="mt-3 max-w-2xl text-ink-muted">
          Dev Time Machine turns the daily.dev archive into an interactive narrative. No external
          AI service — every insight is derived from the article data itself.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="relative rounded-2xl border border-white/[0.06] bg-bg-card/60 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-accent to-accent-cyan text-white">
                  {s.icon}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-ink-dim">step {i + 1}</span>
              </div>
              <div className="mt-4 text-lg font-medium">{s.title}</div>
              <div className="mt-1.5 text-sm text-ink-muted">{s.body}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FooterSection() {
  return (
    <footer className="relative py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-medium">Dev Time Machine</div>
          <div className="text-xs text-ink-dim mt-1">Powered by the daily.dev Public API.</div>
        </div>
        <div className="flex items-center gap-4 text-xs text-ink-dim">
          <a className="hover:text-ink inline-flex items-center gap-1.5" href="https://daily.dev" target="_blank" rel="noreferrer">
            daily.dev
          </a>
          <Link href="/explore" className="hover:text-ink">Explore</Link>
          <Link href="/compare" className="hover:text-ink">Compare</Link>
          <Link href="/capsule/2021" className="hover:text-ink">Capsule</Link>
        </div>
      </div>
    </footer>
  );
}
