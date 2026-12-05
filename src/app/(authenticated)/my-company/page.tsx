import authOptions from "@/app/api/auth/[...nextauth]/authOptions";
import BlankPageWithMessage from "@/components/BlankPageMessage";
import UserSignOut from "@/components/UserSignOut";
import { EventService } from "@/services/EventService";
import { UserService } from "@/services/UserService";
import { getCurrentCompanyId, isCompany } from "@/utils/utils";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function MyCompany() {
  const session = (await getServerSession(authOptions))!;
  const user = await UserService.getMe(session!.cannonToken);
  if (!user) return <UserSignOut />;

  if (!isCompany(user.role)) {
    return (
      <BlankPageWithMessage message="You do not have access to this page." />
    );
  }

  const event = await EventService.getLatest();
  const companyId = getCurrentCompanyId(user, event?.id);
  if (!companyId) {
    return (
      <BlankPageWithMessage message="You are not associated to any company in this edition." />
    );
  }

  redirect(`companies/${companyId}`);
}
