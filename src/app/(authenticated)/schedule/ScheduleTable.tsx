"use client";

import EventDayButton from "@/components/EventDayButton";
import GridList from "@/components/GridList";
import List from "@/components/List";
import { NoResults, SearchBar, useSearchFilters } from "@/components/search";
import { SessionTile } from "@/components/session";
import {
  hasActiveFilters,
  matchesSearch,
  sessionSearchable,
} from "@/utils/search";
import { getEventFullDate } from "@/utils/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

function getPageHeading(kind: string | null) {
  switch (kind) {
    case "keynote":
      return "Keynotes";
    case "presentation":
      return "Presentations";
    case "workshop":
      return "Workshops";
    case "panel":
      return "Panels";
    default:
      return "Schedule";
  }
}

interface ScheduleTableProps {
  sessions: SINFOSession[];
}

export default function ScheduleTable({ sessions }: ScheduleTableProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [showingDay, setShowingDay] = useState<string | null>(null);
  const search = useSearchFilters();

  const dayParam = searchParams.get("day");
  const kindParam = searchParams.get("kind");
  const placeParam = searchParams.get("place");

  // Sessions matching ?kind= and ?place=; day tabs are built from these so
  // they don't disappear while searching
  const baseSessions = useMemo(
    () =>
      sessions
        .filter((s) => {
          return (
            (!kindParam ||
              s.kind.toLowerCase() === kindParam.toLocaleLowerCase()) &&
            (!placeParam ||
              s.place.toLowerCase() === placeParam.toLocaleLowerCase())
          );
        })
        .sort((a, b) => a.date.localeCompare(b.date)),
    [sessions, kindParam, placeParam],
  );

  const sortedDays = useMemo(
    () => Array.from(new Set(baseSessions.map((s) => s.date.split("T")[0]))),
    [baseSessions],
  );

  const searchableSessions = useMemo(
    () => baseSessions.map((s) => ({ session: s, ...sessionSearchable(s) })),
    [baseSessions],
  );

  const sessionsByDay = useMemo(
    () =>
      searchableSessions
        .filter((s) => matchesSearch(s, search.filters))
        .reduce(
          (acc, { session }) => {
            const day = session.date.split("T")[0];
            return { ...acc, [day]: [...(acc[day] || []), session] };
          },
          {} as Record<string, SINFOSession[]>,
        ),
    [searchableSessions, search.filters],
  );

  const visibleDays = sortedDays.filter(
    (d) => (!showingDay || d === showingDay) && sessionsByDay[d]?.length,
  );
  const visibleCount = visibleDays.reduce(
    (acc, d) => acc + sessionsByDay[d].length,
    0,
  );
  // Results across all days, to tell "nothing on this day" from "nothing at all"
  const totalCount = sortedDays.reduce(
    (acc, d) => acc + (sessionsByDay[d]?.length ?? 0),
    0,
  );
  const filtersActive = hasActiveFilters(search.filters);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const searchParamDay = searchParams.get("day");
    const day = searchParamDay === "today" ? today : searchParamDay;
    setShowingDay(sortedDays.find((d) => day === d) || null);
  }, [sortedDays, searchParams]);

  const updateSearchParam = (newDay: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (newDay === dayParam) {
      params.delete("day");
    } else {
      params.set("day", newDay);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const showAllDays = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("day");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  useEffect(() => {
    if (dayParam && sortedDays.includes(dayParam)) {
      setShowingDay(dayParam);
    }
  }, [dayParam, sortedDays]);

  return (
    <>
      <div className="flex flex-col items-start gap-y-2 p-4 text-start text-sm">
        <h1 className="text-2xl font-bold">{getPageHeading(kindParam)}</h1>
        <p className="text-sm text-gray-600">
          Checkout all the available sessions.
        </p>
      </div>
      <SearchBar
        search={search}
        placeholder="Search sessions, speakers, companies"
        resultCount={visibleCount}
      />
      <GridList>
        {sortedDays.map((d) => (
          <EventDayButton
            key={`event-day-${d}`}
            date={d}
            onClick={() => updateSearchParam(d)}
            selected={showingDay === d}
            resultCount={
              filtersActive ? (sessionsByDay[d]?.length ?? 0) : undefined
            }
          />
        ))}
      </GridList>
      {visibleDays.length === 0 &&
        (showingDay && totalCount > 0 ? (
          // Selected day is empty, but other days have results
          <div className="flex w-full flex-col items-center gap-y-3 py-8 text-center text-gray-600">
            <p>
              No results on this day.{" "}
              {`${totalCount} result${totalCount === 1 ? "" : "s"} on other days.`}
            </p>
            <button
              type="button"
              className="button-primary text-sm"
              onClick={showAllDays}
            >
              Show all days
            </button>
          </div>
        ) : (
          <NoResults
            search={search}
            items={searchableSessions}
            emptyMessage="No sessions found"
          />
        ))}
      {visibleDays.map((d) => (
        <List key={d} title={getEventFullDate(d)}>
          {sessionsByDay[d].map((s) => (
            <SessionTile key={s.id} session={s} onlyShowHours={true} />
          ))}
        </List>
      ))}
    </>
  );
}
