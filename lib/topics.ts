export const SUGGESTED_TOPICS = [
  { label: "AI agents", emoji: "🤖", hue: "from-violet-500 to-fuchsia-500" },
  { label: "React", emoji: "⚛️", hue: "from-sky-400 to-cyan-300" },
  { label: "Rust", emoji: "🦀", hue: "from-orange-500 to-amber-300" },
  { label: "TypeScript", emoji: "𝗧𝗦", hue: "from-blue-500 to-indigo-400" },
  { label: "Kubernetes", emoji: "☸️", hue: "from-blue-400 to-cyan-400" },
  { label: "Next.js", emoji: "▲", hue: "from-zinc-200 to-zinc-500" },
  { label: "vibe coding", emoji: "🎨", hue: "from-pink-400 to-rose-300" },
  { label: "MCP", emoji: "🔌", hue: "from-emerald-400 to-teal-400" },
  { label: "GraphQL", emoji: "◈", hue: "from-pink-500 to-fuchsia-400" },
  { label: "Go", emoji: "🐹", hue: "from-cyan-400 to-sky-400" },
  { label: "jQuery", emoji: "🪦", hue: "from-zinc-400 to-zinc-600" },
  { label: "Bun", emoji: "🍞", hue: "from-amber-300 to-yellow-300" },
];

export type FeaturedStory = {
  title: string;
  caption: string;
  href: string;
  mode: "timeline" | "compare" | "capsule";
  accent: string;
};

export const FEATURED_STORIES: FeaturedStory[] = [
  { title: "The Rise of AI Coding Agents", caption: "ai-agents", href: "/timeline/ai-agents", mode: "timeline", accent: "violet" },
  { title: "Rust vs Go", caption: "head-to-head", href: "/compare?a=rust&b=go", mode: "compare", accent: "orange" },
  { title: "The Evolution of React", caption: "react", href: "/timeline/react", mode: "timeline", accent: "cyan" },
  { title: "How Kubernetes Took Over", caption: "kubernetes", href: "/timeline/kubernetes", mode: "timeline", accent: "blue" },
  { title: "The Death of jQuery", caption: "jquery", href: "/timeline/jquery", mode: "timeline", accent: "zinc" },
  { title: "TypeScript Adoption Over Time", caption: "typescript", href: "/timeline/typescript", mode: "timeline", accent: "indigo" },
];
