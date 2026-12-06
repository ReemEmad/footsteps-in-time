"use client";

import Image from "next/image";
import {
  MotionValue,
  motion,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import type { Milestone } from "@models/journey";

const HERO_BACKGROUND = "/images/arabia-gold.jpg";

interface JourneyBackdropProps {
  heroProgress: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
  milestones: Milestone[];
}

export function JourneyBackdrop({
  heroProgress,
  scrollYProgress,
  milestones,
}: JourneyBackdropProps) {
  const reduceMotion = useReducedMotion();

  const heroOpacity = useTransform(heroProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(heroProgress, [0, 1], [1, 1.08]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#05070a]">
      {milestones.map((milestone, i) => (
        <MilestoneBackdrop
          key={milestone.id}
          milestone={milestone}
          index={i}
          total={milestones.length}
          scrollYProgress={scrollYProgress}
          reduceMotion={Boolean(reduceMotion)}
        />
      ))}

      <motion.div
        className="absolute inset-0"
        style={{ opacity: heroOpacity, scale: reduceMotion ? 1 : heroScale }}
      >
        <Image
          src={HERO_BACKGROUND}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          style={{ objectFit: "cover" }}
        />
      </motion.div>

      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />
    </div>
  );
}

// Framer-motion hands scroll-linked transforms to a native ScrollTimeline, where
// the input range becomes WAAPI keyframe offsets. Those must stay within [0, 1],
// so the ramp omits the neighbour stop at the first and last milestone instead of
// running past the ends of the scroll range.
function crossfadeRamp(index: number, total: number) {
  const step = 1 / Math.max(total - 1, 1);
  const breakpoint = index * step;
  const stops: number[] = [];
  const opacities: number[] = [];

  if (index > 0) {
    stops.push(breakpoint - step);
    opacities.push(0);
  }
  stops.push(breakpoint);
  opacities.push(1);
  if (index < total - 1) {
    stops.push(breakpoint + step);
    opacities.push(0);
  }
  if (stops.length < 2) {
    stops.push(1);
    opacities.push(1);
  }

  return {
    stops,
    opacities,
    scaleRange: [
      Math.max(breakpoint - step, 0),
      Math.min(breakpoint + step, 1),
    ],
  };
}

function MilestoneBackdrop({
  milestone,
  index,
  total,
  scrollYProgress,
  reduceMotion,
}: {
  milestone: Milestone;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const { stops, opacities, scaleRange } = crossfadeRamp(index, total);

  const opacity = useTransform(scrollYProgress, stops, opacities);
  const scale = useTransform(scrollYProgress, scaleRange, [1.12, 1]);

  return (
    <motion.div
      className="absolute inset-0"
      style={{ opacity, scale: reduceMotion ? 1 : scale }}
    >
      <Image
        src={milestone.backgroundImage}
        alt=""
        fill
        sizes="100vw"
        loading={index === 0 ? "eager" : "lazy"}
        style={{ objectFit: "cover" }}
      />
    </motion.div>
  );
}
