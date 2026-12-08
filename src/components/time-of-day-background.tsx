"use client";

import { useEffect, useState } from "react";
import { bandForHour, type TimeBand } from "@/lib/time-of-day";

export function TimeOfDayBackground() {
  const [band, setBand] = useState<TimeBand>("day");

  useEffect(() => {
    const updateBand = () => setBand(bandForHour(new Date().getHours()));

    updateBand();
    const intervalId = window.setInterval(updateBand, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return <div className="time-of-day" data-time={band} aria-hidden="true" />;
}
