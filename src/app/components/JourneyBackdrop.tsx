"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { Milestone } from "@models/journey";

const HERO_BACKGROUND = "/images/arabia-gold.jpg";
const FADE_SECONDS = 1.2;

interface JourneyBackdropProps {
  step: number;
  milestones: Milestone[];
}

export function JourneyBackdrop({ step, milestones }: JourneyBackdropProps) {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#05070a]">
      <BackdropImage src={HERO_BACKGROUND} active={step === 0} eager />
      {milestones.map((milestone, i) => (
        <BackdropImage
          key={milestone.id}
          src={milestone.backgroundImage}
          active={step === i + 1}
          eager={i === 0}
        />
      ))}

      <div className="absolute inset-0 z-10 bg-black/45" />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/50 via-transparent to-black/60" />
    </div>
  );
}

// The incoming photo fades in on top while the outgoing one stays fully visible
// underneath until it is covered, so the screen never dips toward the dark ground.
function BackdropImage({
  src,
  active,
  eager,
}: {
  src: string;
  active: boolean;
  eager?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const instant = { duration: 0.01 };
  const fadeIn = reduceMotion ? instant : { duration: FADE_SECONDS };
  const hold = reduceMotion ? instant : { duration: 0.01, delay: FADE_SECONDS };

  return (
    <motion.div
      className="absolute inset-0"
      style={{ zIndex: active ? 1 : 0 }}
      initial={false}
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.08 }}
      transition={{
        opacity: active ? fadeIn : hold,
        scale: active ? { duration: 1.6, ease: "easeOut" } : hold,
      }}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="100vw"
        loading={eager ? "eager" : "lazy"}
        style={{ objectFit: "cover" }}
      />
    </motion.div>
  );
}
