import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding-flow";
import { TimeOfDayBackground } from "@/components/time-of-day-background";

export const metadata: Metadata = { title: "Welcome to Lotus" };

export default function OnboardingPage() {
  return (
    <main className="welcome-screen">
      <TimeOfDayBackground />
      <div className="onboarding-wrap">
        <OnboardingFlow />
      </div>
    </main>
  );
}
