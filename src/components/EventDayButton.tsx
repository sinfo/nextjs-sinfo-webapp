import {
  getEventDay,
  getEventFullDate,
  getEventMonth,
  getEventWeekday,
} from "@/utils/utils";

interface EventDayButtonProps {
  date: string;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  /** Number of search results on this day; shows a badge and dims at 0 */
  resultCount?: number;
}

export default function EventDayButton({
  date,
  onClick,
  selected = false,
  disabled = false,
  resultCount,
}: EventDayButtonProps) {
  const noResults = resultCount === 0;

  return (
    <button
      className={`flex flex-col items-center text-center gap-y-1 py-1 ${noResults && !selected ? "opacity-40" : ""}`}
      title={getEventFullDate(date)}
      onClick={onClick}
      disabled={disabled}
    >
      <span
        className={`relative flex items-center justify-center font-mono rounded-full w-10 h-10 shadow-md focus:shadow-none outline outline-sinfo-primary ${!selected ? "text-sinfo-primary hover:bg-slate-50" : "text-white bg-sinfo-primary"}`}
      >
        {getEventDay(date)}
        {resultCount !== undefined && (
          <span
            aria-label={`${resultCount} results`}
            className={`absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-sans text-xs text-white ${noResults ? "bg-gray-400" : "bg-sinfo-secondary"}`}
          >
            {resultCount}
          </span>
        )}
      </span>
      <div className="flex flex-col items-center justify-center">
        <span className="text-xs">{getEventMonth(date)}</span>
        <span className="text-xs text-gray-600">
          ({getEventWeekday(date, true)})
        </span>
      </div>
    </button>
  );
}
