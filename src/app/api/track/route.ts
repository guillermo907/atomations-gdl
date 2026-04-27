import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { addVisit, detectBrowser, detectDevice, detectOs, maskIp } from "@/lib/analytics";
import type { VisitRecord } from "@/types";

type TrackPayload = {
  path?: string;
  referrer?: string;
  language?: string;
  timezone?: string;
  screen?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json()) as TrackPayload;
  const headerStore = await headers();
  const cookieStore = await cookies();
  const userAgent = headerStore.get("user-agent") ?? "";
  const forwardedFor = headerStore.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() ?? null;

  const existingSessionId = cookieStore.get("auto_gdl_session")?.value;
  const sessionId = existingSessionId ?? randomUUID();

  const visit: VisitRecord = {
    id: randomUUID(),
    sessionId,
    visitedAt: new Date().toISOString(),
    path: payload.path || "/",
    referrer: payload.referrer || "",
    utmSource: payload.utmSource || "",
    utmMedium: payload.utmMedium || "",
    utmCampaign: payload.utmCampaign || "",
    language: payload.language || "unknown",
    timezone: payload.timezone || "unknown",
    screen: payload.screen || "unknown",
    browser: detectBrowser(userAgent),
    os: detectOs(userAgent),
    device: detectDevice(userAgent),
    country: headerStore.get("x-vercel-ip-country") ?? "unknown",
    region: headerStore.get("x-vercel-ip-country-region") ?? "unknown",
    city: headerStore.get("x-vercel-ip-city") ?? "unknown",
    ip: maskIp(ip),
  };

  await addVisit(visit);

  const response = NextResponse.json({ ok: true });

  if (!existingSessionId) {
    response.cookies.set("auto_gdl_session", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }

  return response;
}
