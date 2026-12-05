import Link from "next/link";
import List from "@/components/List";
import { TOPIC_FILTERS } from "@/constants/searchFilters";
import { normalize } from "@/utils/search";

interface TagListProps {
  tags?: string[];
  /** List page the tags link to, already filtered by the clicked tag */
  searchPath: "/companies" | "/speakers" | "/schedule";
  title?: string;
}

/**
 * Tags shown at the bottom of a profile. Topic tags use the same colors as
 * the SearchBar pills; other tags are neutral chips. Renders nothing when
 * there are no tags.
 */
export default function TagList({
  tags,
  searchPath,
  title = "Tags",
}: TagListProps) {
  if (!tags?.length) return null;

  const items = tags.map((tag) => {
    const topic = TOPIC_FILTERS.find((t) => t.id === normalize(tag));
    return topic
      ? {
          key: topic.id,
          label: topic.label,
          href: `${searchPath}?topics=${encodeURIComponent(topic.id)}`,
          className: topic.idleClassName,
        }
      : {
          key: tag,
          label: tag,
          href: `${searchPath}?kw=${encodeURIComponent(tag)}`,
          className: "bg-gray-200 text-gray-700 hover:bg-gray-300",
        };
  });

  // Drop duplicates like "Games" and "games"
  const seen = new Set<string>();
  const uniqueItems = items.filter((item) => {
    const key = normalize(item.key);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Topics first, in the same order as the SearchBar pills
  const topicOrder = TOPIC_FILTERS.map((t) => t.id);
  uniqueItems.sort((a, b) => {
    const ia = topicOrder.indexOf(a.key);
    const ib = topicOrder.indexOf(b.key);
    return (
      (ia === -1 ? topicOrder.length : ia) -
      (ib === -1 ? topicOrder.length : ib)
    );
  });

  return (
    <List title={title}>
      <div className="flex flex-wrap gap-2">
        {uniqueItems.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={`flex h-8 items-center rounded-full px-3 text-sm font-medium transition-colors ${item.className}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </List>
  );
}
