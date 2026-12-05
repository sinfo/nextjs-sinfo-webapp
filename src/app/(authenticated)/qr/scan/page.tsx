import { getServerSession } from "next-auth";
import QRScanner from "./QRScanner";
import UserSignOut from "@/components/UserSignOut";
import { UserService } from "@/services/UserService";
import { EventService } from "@/services/EventService";
import { getCurrentCompanyId } from "@/utils/utils";
import authOptions from "@/app/api/auth/[...nextauth]/authOptions";

export default async function ScanQRCode() {
  const session = await getServerSession(authOptions);

  const user: User | null = await UserService.getMe(session?.cannonToken ?? "");
  if (!user) return <UserSignOut />;

  const event = await EventService.getLatest();

  return (
    <div className="container mx-auto flex-1">
      <QRScanner
        user={user}
        cannonToken={session!.cannonToken}
        companyId={getCurrentCompanyId(user, event?.id)}
      />
    </div>
  );
}
