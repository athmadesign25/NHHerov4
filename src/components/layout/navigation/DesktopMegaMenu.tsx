"use client";

import { type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import DoctorMegaMenu from "./DoctorMegaMenu";
import ServicesMegaMenu from "./ServicesMegaMenu";
import HospitalMegaMenu from "./HospitalMegaMenu";
import EditorialMegaMenu from "./EditorialMegaMenu";
import styles from "./DesktopMegaMenu.module.css";
import navigation from "./NavigationPreview.module.css";

function MenuBody({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  return <div className={styles.body} data-desktop-menu-content={present ? "active" : undefined} inert={!present} aria-hidden={!present || undefined}>{children}</div>;
}

export default function DesktopMegaMenu({ activeMenu, direction, onPointerEnter, onNavigate }: {
  activeMenu: string;
  direction: number;
  onPointerEnter: () => void;
  onNavigate: () => void;
}) {
  const reduced = useReducedMotion();
  const content = activeMenu === "find-a-doctor" ? <DoctorMegaMenu onNavigate={onNavigate} />
    : activeMenu === "hospitals" ? <HospitalMegaMenu onNavigate={onNavigate} />
    : activeMenu === "specialities" ? <ServicesMegaMenu onNavigate={onNavigate} />
    : <EditorialMegaMenu kind={activeMenu === "health-library" ? "health-library" : "about-us"} onNavigate={onNavigate} />;

  return (
    <div className={`${styles.shell} ${navigation.shell}`} id="desktop-navigation-panel"
      data-desktop-menu={activeMenu} data-lenis-prevent onPointerEnter={onPointerEnter}>
      <div className={styles.surface}>
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div key={activeMenu} className={styles.slide} custom={direction}
            variants={{
              enter: (travel: number) => ({ x: reduced ? 0 : travel * 48, opacity: reduced ? 1 : 0 }),
              centre: { x: 0, opacity: 1 },
              leave: (travel: number) => ({ x: reduced ? 0 : travel * -24, opacity: 0 }),
            }} initial="enter" animate="centre" exit="leave"
            transition={{
              x: { duration: reduced ? 0 : duration.slowest, ease: ease.out },
              opacity: { duration: reduced ? 0 : duration.slow, ease: ease.out },
            }}>
            <MenuBody>{content}</MenuBody>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
