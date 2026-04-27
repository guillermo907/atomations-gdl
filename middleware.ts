import { withAuth } from "next-auth/middleware";
import { isAllowedAdminEmail, loginRoute } from "@/lib/auth-shared";

export default withAuth({
  pages: {
    signIn: loginRoute,
  },
  callbacks: {
    authorized({ token }) {
      return isAllowedAdminEmail(token?.email);
    },
  },
});

export const config = {
  matcher: ["/admin/:path*"],
};
