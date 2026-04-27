"use client";

import { useEffect } from "react";

type Props = {
  path: string;
};

export function AnalyticsTracker({ path }: Props) {
  useEffect(() => {
    const payload = {
      path,
      referrer: document.referrer,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screen: `${window.screen.width}x${window.screen.height}`,
      utmSource: new URLSearchParams(window.location.search).get("utm_source") ?? "",
      utmMedium: new URLSearchParams(window.location.search).get("utm_medium") ?? "",
      utmCampaign: new URLSearchParams(window.location.search).get("utm_campaign") ?? "",
    };

    void fetch("/api/track", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  }, [path]);

  return null;
}
