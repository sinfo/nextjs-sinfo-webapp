"use client";

import GridList from "@/components/GridList";
import { NoResults, SearchBar, useSearchFilters } from "@/components/search";
import { SpeakerTile } from "@/components/speaker";
import { matchesSearch, speakerSearchable } from "@/utils/search";
import { useMemo } from "react";

interface SpeakersListProps {
  speakers: Speaker[];
}

export default function SpeakersList({ speakers }: SpeakersListProps) {
  const search = useSearchFilters();

  const searchableSpeakers = useMemo(
    () => speakers.map((s) => ({ speaker: s, ...speakerSearchable(s) })),
    [speakers],
  );

  const filteredSpeakers = useMemo(
    () =>
      searchableSpeakers
        .filter((s) => matchesSearch(s, search.filters))
        .map((s) => s.speaker),
    [searchableSpeakers, search.filters],
  );

  return (
    <>
      <SearchBar
        search={search}
        placeholder="Search speakers"
        resultCount={filteredSpeakers.length}
      />
      <GridList title="Speakers">
        {filteredSpeakers.length === 0 && (
          <NoResults
            search={search}
            items={searchableSpeakers}
            emptyMessage="No speakers found"
          />
        )}
        {filteredSpeakers.map((s) => (
          <SpeakerTile key={s.id} speaker={s} />
        ))}
      </GridList>
    </>
  );
}
