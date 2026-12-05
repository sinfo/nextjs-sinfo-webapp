/**
 * Single source of truth for the search filters shown in every SearchBar.
 *
 * - `TOPIC_FILTERS` are the highlighted pills. An item matches a topic when
 *   its `tags` (or inherited tags, for sessions) contain the topic `id`.
 * - `KEYWORD_SUGGESTIONS` are shown in the collapsible "Keywords" panel.
 *   Keywords match both tags and the item's searchable text.
 *
 * Tailwind classes must be written in full (no string interpolation) so the
 * compiler can find them; this folder is listed in tailwind.config.ts.
 */

export type TopicFilter = {
  id: string;
  label: string;
  /** Classes when the pill is not selected */
  idleClassName: string;
  /** Classes when the pill is selected */
  activeClassName: string;
};

export const TOPIC_FILTERS: TopicFilter[] = [
  {
    id: "artificial-intelligence",
    label: "Artificial Intelligence",
    idleClassName: "bg-violet-100 text-violet-700 hover:bg-violet-200",
    activeClassName: "bg-violet-600 text-white",
  },
  {
    id: "software-engineering",
    label: "Software Engineering",
    idleClassName: "bg-sky-100 text-sky-700 hover:bg-sky-200",
    activeClassName: "bg-sky-600 text-white",
  },
  {
    id: "cybersecurity",
    label: "Cybersecurity",
    idleClassName: "bg-red-100 text-red-700 hover:bg-red-200",
    activeClassName: "bg-red-600 text-white",
  },
  {
    id: "multimedia",
    label: "Multimedia",
    idleClassName: "bg-amber-100 text-amber-800 hover:bg-amber-200",
    activeClassName: "bg-amber-500 text-white",
  },
  {
    id: "games",
    label: "Games",
    idleClassName: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200",
    activeClassName: "bg-emerald-600 text-white",
  },
];

export const KEYWORD_SUGGESTIONS: string[] = [
  "tecnico",
  "startup",
  "research",
  "cloud",
  "data",
  "web",
  "mobile",
];
