"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import about from "../about-us/AboutUs.module.css";

export default function LeadershipHero({ children }: { children: ReactNode }) {
  const { heroMotionStyle } = useLibraryHeroBlendShrink();

  return (
    <motion.section id="leadership" className={about.detailHero}
      data-nav-theme="dark" aria-labelledby="leadership-title"
      style={heroMotionStyle}>
      {children}
    </motion.section>
  );
}
