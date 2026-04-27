import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { isAllowedAdminEmail, loginRoute } from "@/lib/auth-shared";

export async function requireAdminAuth(next = "/admin") {
  const session = await getServerSession(authOptions);

  if (!isAllowedAdminEmail(session?.user?.email)) {
    redirect(`${loginRoute}?next=${encodeURIComponent(next)}`);
  }

  return session;
}
