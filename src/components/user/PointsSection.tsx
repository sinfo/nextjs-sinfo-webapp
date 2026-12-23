import List from "@/components/List";
import { ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";

interface PointsSectionProps {
  points: number;
}

export default function PointsSection({ points }: PointsSectionProps) {
  return (
    <List title="Points" description="Collect achievements to earn points">
      <div className="flex flex-col gap-y-4 p-4 rounded-md shadow-md text-white bg-gradient-to-br from-sinfo-primary to-sinfo-quinary">
        <div className="flex items-center gap-x-4">
          <Trophy size={48} strokeWidth={1.5} className="shrink-0" />
          <div className="flex flex-col">
            <span className="text-4xl font-bold leading-none">{points}</span>
            <span className="text-sm uppercase tracking-wide">
              {points === 1 ? "point" : "points"}
            </span>
          </div>
        </div>
        <Link
          href="/profile/points"
          className="button bg-white text-sinfo-primary text-sm font-semibold px-4 py-2 rounded-md shadow-md hover:bg-slate-50"
        >
          How to earn points
          <ChevronRight size={16} />
        </Link>
      </div>
    </List>
  );
}
