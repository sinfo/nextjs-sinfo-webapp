import authOptions from "@/app/api/auth/[...nextauth]/authOptions";
import BlankPageWithMessage from "@/components/BlankPageMessage";
import List from "@/components/List";
import UserSignOut from "@/components/UserSignOut";
import { AchievementService } from "@/services/AchievementService";
import { UserService } from "@/services/UserService";
import { formatAchievementKind, isAttendee } from "@/utils/utils";
import {
  Award,
  CalendarDays,
  FileUser,
  LucideIcon,
  Mic,
  Presentation,
  Sparkles,
  Store,
  Wrench,
} from "lucide-react";
import { getServerSession } from "next-auth";
import Link from "next/link";

const ICON_BY_KIND: Record<AchievementKind, LucideIcon> = {
  cv: FileUser,
  stand: Store,
  standDay: CalendarDays,
  secret: Sparkles,
  session: Presentation,
  presentation: Presentation,
  workshop: Wrench,
  keynote: Mic,
  other: Award,
};

// Partial, so a kind without instructions still shows up with its points
const HOW_TO_EARN: Partial<Record<AchievementKind, string>> = {
  cv: "Upload your CV in your profile.",
  stand: "Visit a company stand and ask them to scan your QR code.",
  standDay: "Visit every company stand on the same day.",
  secret:
    "Find the secret QR codes hidden around the venue and scan them in the app.",
  session: "Attend a session and get your QR code scanned at the entrance.",
  presentation:
    "Attend a company presentation and get your QR code scanned at the entrance.",
  workshop: "Attend a workshop and get your QR code scanned at the entrance.",
  keynote: "Attend a keynote and get your QR code scanned at the entrance.",
  other: "Take part in the special activities announced during the event.",
};

export default async function Points() {
  const achievements = await AchievementService.getAchievements();

  if (!achievements?.length) {
    return <BlankPageWithMessage message="No achievements found." />;
  }

  const session = (await getServerSession(authOptions))!;
  const user = await UserService.getMe(session.cannonToken);
  if (!user) return <UserSignOut />;

  const achievementsByKind = achievements.reduce(
    (acc, a) => ({ ...acc, [a.kind]: [...(acc[a.kind] || []), a] }),
    {} as Record<AchievementKind, Achievement[]>,
  );

  const kinds = (Object.keys(achievementsByKind) as AchievementKind[])
    .map((kind) => {
      const values = achievementsByKind[kind].map((a) => a.value);
      const earned = achievementsByKind[kind]
        .filter((a) => a.users?.includes(user.id))
        .reduce((acc, a) => acc + a.value, 0);
      return {
        kind,
        min: Math.min(...values),
        max: Math.max(...values),
        earned,
      };
    })
    .filter((k) => k.max > 0)
    // Biggest rewards first
    .sort((a, b) => b.max - a.max);

  const totalPoints = kinds.reduce((acc, k) => acc + k.earned, 0);

  return (
    <div className="container mx-auto">
      <div className="flex flex-col items-start gap-y-2 p-4 text-start text-sm">
        <h1 className="text-2xl font-bold">How to earn points</h1>
        <p className="text-gray-600 dark:text-gray-400">
          You have {totalPoints} points.
          {/* Only attendees can win prizes */}
          {isAttendee(user.role) && (
            <>
              {" "}
              Points also count as entries in the CV and daily{" "}
              <Link href="/prizes" className="text-link">
                prize draws
              </Link>
              , so the more you have, the better your chances.
            </>
          )}
        </p>
      </div>

      <List
        bottomLink="/profile/achievements"
        bottomLinkText="See all achievements"
      >
        {kinds.map(({ kind, min, max, earned }) => {
          const Icon = ICON_BY_KIND[kind] ?? Award;
          return (
            <div
              key={kind}
              className="flex items-start gap-x-4 px-4 py-3 bg-white rounded-md shadow-md text-sm dark:bg-gray-800 dark:text-gray-100"
            >
              <Icon
                size={24}
                className="shrink-0 text-sinfo-primary dark:text-indigo-300"
              />
              <div className="flex flex-col flex-1 gap-y-1 min-w-0">
                <div className="flex items-center justify-between gap-x-2">
                  <span className="font-semibold">
                    {formatAchievementKind(kind)}
                  </span>
                  <span className="shrink-0 bg-sinfo-tertiary text-white rounded-md px-2 py-0.5 text-xs font-bold">
                    {min === max ? `+${max}` : `+${min}–${max}`} pts
                  </span>
                </div>
                {HOW_TO_EARN[kind] && (
                  <p className="text-gray-600 dark:text-gray-400">
                    {HOW_TO_EARN[kind]}
                  </p>
                )}
                {earned > 0 && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Earned so far: {earned} points
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </List>
    </div>
  );
}
