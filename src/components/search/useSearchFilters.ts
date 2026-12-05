"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalize, SearchFilters } from "@/utils/search";

const TEXT_PARAM = "q";
const TOPICS_PARAM = "topics";
const KEYWORDS_PARAM = "kw";
const TEXT_DEBOUNCE_MS = 300;

function parseList(value: string | null): string[] {
  return value ? value.split(",").filter((v) => !!v) : [];
}

/**
 * Search state stored in the URL (?q=...&topics=a,b&kw=x,y) so it survives
 * reloads and can be shared as a link. Other query params (e.g. ?day= and
 * ?kind= in /schedule) are preserved.
 *
 * The URL is updated with the native window.history.replaceState, NOT
 * router.replace: Next 14.2 syncs useSearchParams from it without a server
 * round trip. router.replace re-rendered the page on the server, refetching
 * the whole list from Cannon on every filter change (~300–450 ms each).
 * Filter changes do NOT create browser history entries: the back button
 * leaves the page instead of undoing the last filter.
 */
export function useSearchFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // useSearchParams updates asynchronously after a URL change. Keep the last
  // requested params so fast consecutive clicks build on each other instead
  // of on a stale value (no extra latency, just memory).
  const pendingParams = useRef<URLSearchParams | null>(null);
  useEffect(() => {
    if (pendingParams.current?.toString() === searchParams.toString()) {
      pendingParams.current = null;
    }
  }, [searchParams]);

  const currentParams = useCallback(
    () =>
      new URLSearchParams(
        pendingParams.current?.toString() ?? window.location.search,
      ),
    [],
  );

  const urlText = searchParams.get(TEXT_PARAM) ?? "";
  const topicsParam = searchParams.get(TOPICS_PARAM);
  const keywordsParam = searchParams.get(KEYWORDS_PARAM);

  const filters: SearchFilters = useMemo(
    () => ({
      text: urlText,
      topics: parseList(topicsParam),
      keywords: parseList(keywordsParam),
    }),
    [urlText, topicsParam, keywordsParam],
  );

  // Input value is local so typing feels instant; the URL is updated debounced
  const [text, setTextState] = useState(urlText);
  const debounceRef = useRef<NodeJS.Timeout>();
  const lastPushedText = useRef(urlText);

  // Sync input when the URL changes from outside (back button, links)
  useEffect(() => {
    if (urlText !== lastPushedText.current) {
      lastPushedText.current = urlText;
      setTextState(urlText);
    }
  }, [urlText]);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const updateParams = useCallback(
    (changes: Record<string, string | null>) => {
      const params = currentParams();
      Object.entries(changes).forEach(([key, value]) => {
        if (value) params.set(key, value);
        else params.delete(key);
      });
      pendingParams.current = params;
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        query ? `${pathname}?${query}` : pathname,
      );
    },
    [currentParams, pathname],
  );

  /** Latest list value, including changes whose navigation hasn't landed */
  const currentList = useCallback(
    (param: string) => parseList(currentParams().get(param)),
    [currentParams],
  );

  const setText = useCallback(
    (value: string) => {
      setTextState(value);
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        lastPushedText.current = value;
        updateParams({ [TEXT_PARAM]: value.trim() ? value : null });
      }, TEXT_DEBOUNCE_MS);
    },
    [updateParams],
  );

  const toggleTopic = useCallback(
    (topic: string) => {
      const current = currentList(TOPICS_PARAM);
      const topics = current.includes(topic)
        ? current.filter((t) => t !== topic)
        : [...current, topic];
      updateParams({ [TOPICS_PARAM]: topics.join(",") || null });
    },
    [currentList, updateParams],
  );

  const clearTopics = useCallback(
    () => updateParams({ [TOPICS_PARAM]: null }),
    [updateParams],
  );

  const addKeyword = useCallback(
    (raw: string) => {
      const keyword = raw.replace(/,/g, " ").trim();
      if (!keyword) return;
      const current = currentList(KEYWORDS_PARAM);
      const exists = current.some((k) => normalize(k) === normalize(keyword));
      if (exists) return;
      updateParams({ [KEYWORDS_PARAM]: [...current, keyword].join(",") });
    },
    [currentList, updateParams],
  );

  const removeKeyword = useCallback(
    (keyword: string) => {
      const keywords = currentList(KEYWORDS_PARAM).filter((k) => k !== keyword);
      updateParams({ [KEYWORDS_PARAM]: keywords.join(",") || null });
    },
    [currentList, updateParams],
  );

  const clearAll = useCallback(() => {
    clearTimeout(debounceRef.current);
    lastPushedText.current = "";
    setTextState("");
    updateParams({
      [TEXT_PARAM]: null,
      [TOPICS_PARAM]: null,
      [KEYWORDS_PARAM]: null,
    });
  }, [updateParams]);

  return {
    filters,
    text,
    setText,
    toggleTopic,
    clearTopics,
    addKeyword,
    removeKeyword,
    clearAll,
  };
}

export type SearchFiltersState = ReturnType<typeof useSearchFilters>;
