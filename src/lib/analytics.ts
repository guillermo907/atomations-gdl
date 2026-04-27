import { cache } from "react";
import { readJsonFile, writeJsonFile } from "@/lib/storage";
import type { AnalyticsSnapshot, VisitRecord } from "@/types";

const ANALYTICS_FILE = "analytics.json";

const defaultAnalytics: AnalyticsSnapshot = {
  visits: [],
};

export const getAnalytics = cache(async () => {
  return readJsonFile<AnalyticsSnapshot>(ANALYTICS_FILE, defaultAnalytics);
});

export async function addVisit(visit: VisitRecord) {
  const analytics = await readJsonFile<AnalyticsSnapshot>(ANALYTICS_FILE, defaultAnalytics);
  const visits = [visit, ...analytics.visits].slice(0, 500);
  await writeJsonFile(ANALYTICS_FILE, { visits });
}

export async function getAnalyticsSummary() {
  const analytics = await getAnalytics();
  const visits = analytics.visits;
  const uniqueSessions = new Set(visits.map((visit) => visit.sessionId)).size;
  const today = new Date().toISOString().slice(0, 10);
  const todayVisits = visits.filter((visit) => visit.visitedAt.startsWith(today)).length;

  const bySource = visits.reduce<Record<string, number>>((acc, visit) => {
    const key = visit.utmSource || visit.referrer || "direct";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const topSources = Object.entries(bySource)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, value]) => ({ label, value }));

  return {
    totalVisits: visits.length,
    uniqueSessions,
    todayVisits,
    topSources,
    recentVisits: visits.slice(0, 10),
  };
}

export function detectDevice(userAgent: string): VisitRecord["device"] {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return "tablet";
  if (/mobi|iphone|android/.test(ua)) return "mobile";
  return "desktop";
}

export function detectBrowser(userAgent: string) {
  if (/edg\//i.test(userAgent)) return "Edge";
  if (/chrome\//i.test(userAgent)) return "Chrome";
  if (/safari\//i.test(userAgent) && !/chrome\//i.test(userAgent)) return "Safari";
  if (/firefox\//i.test(userAgent)) return "Firefox";
  return "Unknown";
}

export function detectOs(userAgent: string) {
  if (/mac os x/i.test(userAgent)) return "macOS";
  if (/windows/i.test(userAgent)) return "Windows";
  if (/android/i.test(userAgent)) return "Android";
  if (/iphone|ipad|ios/i.test(userAgent)) return "iOS";
  if (/linux/i.test(userAgent)) return "Linux";
  return "Unknown";
}

export function maskIp(ip: string | null) {
  if (!ip) return "unknown";

  if (ip.includes(".")) {
    const parts = ip.split(".");
    return `${parts[0]}.${parts[1]}.x.x`;
  }

  return `${ip.slice(0, 4)}::`;
}
