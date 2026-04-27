export const loginRoute = "/login";

export function getAdminEmail() {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
}

export function isAllowedAdminEmail(email?: string | null) {
  const adminEmail = getAdminEmail();

  if (!adminEmail || !email) {
    return false;
  }

  return email.trim().toLowerCase() === adminEmail;
}
