import { CURATED_TAGS } from "@/lib/tags";
import { TimelineView } from "./timeline-view";

type Params = { topic: string };

function labelFor(topic: string): string {
  const known = CURATED_TAGS.find((t) => t.value === topic);
  if (known) return known.label;
  return topic.replace(/[-_]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { topic } = await params;
  const label = labelFor(topic);
  return {
    title: `${label} · Dev Time Machine`,
    description: `Trend timeline for ${label} — built on daily.dev.`,
  };
}

export default async function TimelinePage({ params }: { params: Promise<Params> }) {
  const { topic } = await params;
  const label = labelFor(topic);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <TimelineView topic={topic} label={label} />
    </div>
  );
}
