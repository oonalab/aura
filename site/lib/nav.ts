// The one source for the site's structure: six chapters, 39 pages, in reading order.
// A page's `id` is its URL slug (`/agent/`) and its file name (`content/<chapter>/<id>.mdx`).
// The sidebar, the pager, search, Related cards and static params all read from here.

/** The five page types. Each has a fixed block order; see AUTHORING.md. */
export type PageType = "guide" | "part" | "foundation" | "pattern" | "reference";

export interface NavPage {
  id: string;
  title: string;
  /** One line, shown under the title and on Related cards. */
  summary: string;
  type: PageType;
}

export interface Chapter {
  id: string;
  title: string;
  /** What the chapter is for, in a few words. */
  job: string;
  pages: readonly NavPage[];
}

const page = (type: PageType) => (id: string, title: string, summary: string): NavPage => ({ id, title, summary, type });
const guide = page("guide");
const part = page("part");
const foundation = page("foundation");
const pattern = page("pattern");
const reference = page("reference");

export const CHAPTERS: readonly Chapter[] = [
  {
    id: "start",
    title: "Start",
    job: "Why Aura, and running in five minutes",
    pages: [
      guide("introduction", "Introduction", "The interface stays quiet. The agent moves."),
      guide("principles", "Principles", "Why Aura is designed this way, and what each choice rules out."),
      guide("installation", "Installation", "Add the registry, add the theme, check it worked."),
      guide("first-agent", "Your first agent", "From an empty page to an agent that follows your app state."),
      guide("theming", "Theming", "Aura reads your shadcn theme before any token of its own."),
    ],
  },
  {
    id: "agent",
    title: "The Agent",
    job: "The one part nobody else has, in one place",
    pages: [
      part("agent", "Agent", "A small body that shows what your AI is doing."),
      part("actions", "Actions", "Nineteen things an agent can be doing, and how to pick one."),
      part("presence", "Presence", "The agent leaves its corner and goes to the thing it is changing."),
      part("co-creation", "Co-creation", "How a person and an agent share the same surface."),
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    job: "The material and the motion, one page per subject",
    pages: [
      foundation("colour", "Colour", "Monochrome by default, taken from your theme."),
      foundation("light", "Light", "Seven lights, the beam and the glow, and when colour is allowed."),
      foundation("field", "Field", "A slow coloured ground for hero and empty states."),
      foundation("surfaces", "Surfaces", "Depth by fill: ground, panel, raised, material."),
      foundation("glass", "Glass", "A floating layer for controls that sit above content."),
      foundation("type", "Type and shape", "Mono micro-labels and numbers that line up."),
      foundation("motion", "Motion", "Four springs and six verbs. Every moving thing uses them."),
      foundation("status", "Status", "The beam for what is the agent's or needs you. A badge for the rest."),
      foundation("loading", "Loading and progress", "One thing at different zooms: what shows, and when."),
    ],
  },
  {
    id: "components",
    title: "Components",
    job: "One page per installable part",
    pages: [
      part("components", "Overview", "Every part, live, on one screen."),
      part("controls", "Controls", "Segmented control, switch and lens."),
      part("meter", "Meter", "A bar for a real, measured fraction."),
      part("section-nav", "Section nav", "A rail or jump pills for a long page."),
      part("page-nav", "Page nav", "A rail of links between sibling pages."),
      part("number", "Number", "Digits that roll to a new value."),
      part("stat", "Stat", "A labelled number with a change."),
      part("work", "Work", "One part for loading and progress, at four zooms."),
      part("charts", "Charts", "Bars, axis, delta and heat in the monochrome set."),
      part("chat-parts", "Chat parts", "Thread, message and prompt."),
    ],
  },
  {
    id: "patterns",
    title: "Patterns",
    job: "What your product could look like",
    pages: [
      pattern("chat-reply", "Chat reply", "Thinking, writing, done, in a real thread."),
      pattern("voice-mode", "Voice mode", "Listening and speaking with a ring and a level."),
      pattern("agent-on-a-canvas", "Agent on a canvas", "The agent travels across a map or board to the item it is working on."),
      pattern("co-editing", "Co-editing", "An agent suggests inside your document and you decide."),
      pattern("dashboard", "Dashboard", "Numbers that update themselves, in monochrome."),
      pattern("glass-toolbar", "Glass toolbar", "A floating bar that splits, presses and fades content under it."),
    ],
  },
  {
    id: "reference",
    title: "Reference",
    job: "Facts to look up",
    pages: [
      reference("api", "API", "Every export, searchable."),
      reference("server-rendering", "Server rendering", "What renders before script runs."),
      reference("performance", "Performance", "Size budgets that CI enforces."),
      reference("browser-support", "Browser support", "What works where, and the fallback."),
      reference("accessibility", "Accessibility", "Motion, transparency, contrast and screen readers, gathered."),
      reference("contributing", "Contributing", "How to add a part, and what CI checks."),
    ],
  },
];

export interface FlatPage extends NavPage {
  chapter: Chapter;
  /** Site-relative URL, without the base path. */
  href: string;
}

/** The page at `/`. */
export const HOME_ID = "introduction";

export const PAGES: readonly FlatPage[] = CHAPTERS.flatMap((chapter) =>
  chapter.pages.map((p) => ({ ...p, chapter, href: p.id === HOME_ID ? "/" : `/${p.id}/` })),
);

const BY_ID = new Map(PAGES.map((p) => [p.id, p]));

export function findPage(id: string): FlatPage | undefined {
  return BY_ID.get(id);
}

/** Previous and next in the whole reading order. */
export function neighbours(id: string): { prev?: FlatPage; next?: FlatPage } {
  const index = PAGES.findIndex((p) => p.id === id);
  return { prev: PAGES[index - 1], next: index >= 0 ? PAGES[index + 1] : undefined };
}

/** Where a page's MDX lives, relative to the site root. */
export const contentPath = (p: FlatPage) => `content/${p.chapter.id}/${p.id}.mdx`;
