"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Button } from "@components/ui/button";

interface OpeningSceneProps {
  active: boolean;
  onBegin: () => void;
}

export function OpeningScene({ active, onBegin }: OpeningSceneProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      className="opening-scene"
      inert={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, y: active ? 0 : -24 }}
      transition={{ duration: reduceMotion ? 0 : 0.6 }}
    >
      <p className="opening-kicker">
        <span>✦</span> AN INTERACTIVE CHRONICLE · 570—630 CE
      </p>
      <h1>
        Where history
        <br />
        <em>comes alive.</em>
      </h1>
      <p className="opening-copy">
        Follow the moments, places, and people that shaped the earliest chapters
        of Islam.
      </p>
      <Button className="scroll-cue" onClick={onBegin}>
        <span>BEGIN THE JOURNEY</span>
        <ArrowDown />
      </Button>
    </motion.section>
  );
}
