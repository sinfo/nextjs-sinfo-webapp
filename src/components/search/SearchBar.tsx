"use client";

import { Check, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { KEYWORD_SUGGESTIONS, TOPIC_FILTERS } from "@/constants/searchFilters";
import {
  hasActiveFilters,
  matchesSearch,
  normalize,
  Searchable,
} from "@/utils/search";
import { SearchFiltersState } from "./useSearchFilters";

interface SearchBarProps {
  search: SearchFiltersState;
  placeholder?: string;
  /** Number of results after filtering; shown when a filter is active */
  resultCount?: number;
  /** Stick below the toolbar while scrolling */
  sticky?: boolean;
}

const PILL_CLASSES =
  "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 h-9 text-sm font-medium transition-colors";

export default function SearchBar({
  search,
  placeholder = "Search",
  resultCount,
  sticky = true,
}: SearchBarProps) {
  const {
    filters,
    text,
    setText,
    toggleTopic,
    clearTopics,
    addKeyword,
    removeKeyword,
    clearAll,
  } = search;
  const [showKeywords, setShowKeywords] = useState(false);
  const [keywordInput, setKeywordInput] = useState("");

  const activeKeywords = new Set(filters.keywords.map(normalize));
  const suggestions = KEYWORD_SUGGESTIONS.filter(
    (k) => !activeKeywords.has(normalize(k)),
  );

  function handleAddKeyword(e: FormEvent) {
    e.preventDefault();
    addKeyword(keywordInput);
    setKeywordInput("");
  }

  return (
    <div
      className={`${sticky ? "sticky top-16 z-[9]" : ""} flex flex-col gap-y-3 bg-gray-100 px-4 pt-4 pb-2`}
    >
      {/* Text search + keywords toggle */}
      <div className="flex gap-x-2">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={text}
            placeholder={placeholder}
            aria-label={placeholder}
            className="h-11 w-full rounded-md border bg-white pl-10 pr-10 shadow-md [&::-webkit-search-cancel-button]:hidden"
            onChange={(e) => setText(e.target.value)}
          />
          {text && (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-gray-400 hover:text-gray-700"
              onClick={() => setText("")}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <button
          type="button"
          aria-expanded={showKeywords}
          aria-label="Keywords"
          className={`relative flex h-11 items-center gap-x-2 rounded-md border px-3 shadow-md ${showKeywords ? "bg-sinfo-primary text-white" : "bg-white text-gray-700"}`}
          onClick={() => setShowKeywords((v) => !v)}
        >
          <SlidersHorizontal size={18} />
          <span className="hidden text-sm sm:inline">Keywords</span>
          {filters.keywords.length > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sinfo-secondary px-1 text-xs text-white">
              {filters.keywords.length}
            </span>
          )}
        </button>
      </div>

      {/* Highlighted topics: horizontal scroll on mobile, wrap on desktop */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <button
          type="button"
          aria-pressed={filters.topics.length === 0}
          className={`${PILL_CLASSES} ${filters.topics.length === 0 ? "bg-sinfo-primary text-white" : "bg-white text-gray-700 hover:bg-gray-200"}`}
          onClick={clearTopics}
        >
          {filters.topics.length === 0 && <Check size={16} />}
          All
        </button>
        {TOPIC_FILTERS.map((topic) => {
          const active = filters.topics.includes(topic.id);
          return (
            <button
              key={topic.id}
              type="button"
              aria-pressed={active}
              className={`${PILL_CLASSES} ${active ? topic.activeClassName : topic.idleClassName}`}
              onClick={() => toggleTopic(topic.id)}
            >
              {active && <Check size={16} />}
              {topic.label}
            </button>
          );
        })}
      </div>

      {/* Keywords panel */}
      {showKeywords && (
        <div className="flex flex-col gap-y-2 rounded-md bg-white p-3 shadow-md">
          <form className="flex gap-x-2" onSubmit={handleAddKeyword}>
            <input
              type="text"
              value={keywordInput}
              placeholder="Add a keyword, e.g. tecnico"
              aria-label="Add a keyword"
              enterKeyHint="done"
              className="h-10 flex-1 rounded-md border px-3 text-sm"
              onChange={(e) => setKeywordInput(e.target.value)}
            />
            <button
              type="submit"
              aria-label="Add keyword"
              disabled={!keywordInput.trim()}
              className="button-primary h-10 px-3"
            >
              <Plus size={18} />
            </button>
          </form>
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-gray-500">Suggestions:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="h-8 rounded-full border border-dashed border-gray-300 px-3 text-gray-600 hover:bg-gray-100"
                  onClick={() => addKeyword(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active keywords stay visible even when the panel is closed */}
      {filters.keywords.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.keywords.map((k) => (
            <span
              key={k}
              className="flex h-8 items-center gap-x-1 rounded-full bg-gray-700 pl-3 pr-1 text-sm text-white"
            >
              {k}
              <button
                type="button"
                aria-label={`Remove keyword ${k}`}
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-gray-600"
                onClick={() => removeKeyword(k)}
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}

      {hasActiveFilters(filters) && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            {resultCount !== undefined &&
              `${resultCount} result${resultCount === 1 ? "" : "s"}`}
          </span>
          <button type="button" className="text-link" onClick={clearAll}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

interface NoResultsProps {
  search: SearchFiltersState;
  /** The searchable items the filters were applied to */
  items: Searchable[];
  /** Shown when the list is empty without any filter */
  emptyMessage: string;
}

/**
 * Empty state for a filtered list. Picks the message from the actual cause:
 * - no filters: the list itself is empty -> `emptyMessage`
 * - the selected topics alone already match nothing -> "No results for X yet"
 *   (nobody has that tag yet)
 * - otherwise the combination is too narrow -> "No results match your filters"
 */
export function NoResults({ search, items, emptyMessage }: NoResultsProps) {
  const { filters, clearAll } = search;

  let message = emptyMessage;
  if (hasActiveFilters(filters)) {
    const topicsAlone = { text: "", topics: filters.topics, keywords: [] };
    const topicsMatchNothing =
      filters.topics.length > 0 &&
      !items.some((item) => matchesSearch(item, topicsAlone));

    if (topicsMatchNothing) {
      const labels = TOPIC_FILTERS.filter((t) =>
        filters.topics.includes(t.id),
      ).map((t) => t.label);
      message = `No results for ${labels.join(" or ")} yet`;
    } else {
      message = "No results match your filters";
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-y-3 py-8 text-center text-gray-600">
      <p>{message}</p>
      {hasActiveFilters(filters) && (
        <button
          type="button"
          className="button-primary text-sm"
          onClick={clearAll}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
