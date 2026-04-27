export type ThemeMode = "dark" | "light";

export type ThemePalette = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
};

export type BackgroundAsset = {
  originalUrl: string;
  blurredUrl: string;
  updatedAt: string;
};

export type SiteConfig = {
  brandName: string;
  headline: string;
  subheadline: string;
  defaultMode: ThemeMode;
  backgroundAsset: BackgroundAsset | null;
  themes: Record<ThemeMode, ThemePalette>;
};

export type VisitRecord = {
  id: string;
  sessionId: string;
  visitedAt: string;
  path: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  language: string;
  timezone: string;
  screen: string;
  browser: string;
  os: string;
  device: "desktop" | "mobile" | "tablet";
  country: string;
  region: string;
  city: string;
  ip: string;
};

export type AnalyticsSnapshot = {
  visits: VisitRecord[];
};
