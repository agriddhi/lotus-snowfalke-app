import { PetCompanion } from "@/components/pet-companion";

export default function PetPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · pet companion</p>
        <h1 id="page-title">Pet Companion</h1>
        <p className="lede">
          A gentle companion for your progress — here to celebrate small
          steps with you. Resting, happy, or delighted: never sad, never a
          guilt trip.
        </p>
      </section>

      <PetCompanion />

      <section className="empty-state" aria-labelledby="pet-next-heading">
        <h2 id="pet-next-heading">What comes later</h2>
        <p>
          In this version your pet lives only in this browser on this device
          (name, pets, and treats included) — the paw-drawn cat is an original
          prototype pending your review. Accessories bought with earned
          points, richer animation, and cloud sync arrive with the later
          server-authoritative points and persistence increments. Nothing
          here can be bought with real money, ever.
        </p>
      </section>
    </>
  );
}
