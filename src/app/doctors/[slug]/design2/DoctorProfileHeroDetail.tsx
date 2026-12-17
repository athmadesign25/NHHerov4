"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import DoctorDetailsSheet, { useDoctorDetailsSheet } from "@/app/search/designs/d20/DoctorDetailsSheet";
import sheetStyles from "@/app/search/designs/d20/DoctorDetailsSheet.module.css";
import profileStyles from "@/components/ui/profile/ProfilePage.module.css";
import styles from "./DoctorProfileHeroDetail.module.css";

export default function DoctorProfileHeroDetail({ text, items, label, section, onNavigate, className = "" }: {
  text: string;
  items: string[];
  label: "specialties" | "qualifications" | "expertise";
  section?: string;
  onNavigate: (section: string, keyboard: boolean) => void;
  className?: string;
}) {
  const measure = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const mobile = useDoctorDetailsSheet();
  const [overflow, setOverflow] = useState(false);
  const [open, setOpen] = useState(false);
  const title = label === "specialties" ? "Specialities" : label === "qualifications" ? "Qualifications" : "Expertise";
  const actionLabel = label === "expertise" ? "View full expertise below" : `View all ${label} below`;
  if (open && !mobile) setOpen(false);

  useEffect(() => {
    const element = measure.current;
    if (!element) return;
    let disposed = false;
    const update = () => {
      if (disposed) return;
      // Measure all available copy space before reserving the chevron. Mobile
      // specialties can fill two lines; other rows keep their single-line limit.
      const clipped = element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1;
      const needsDisclosure = (mobile || !!section) && clipped;
      setOverflow(needsDisclosure);
      if (!needsDisclosure) setOpen(false);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    document.fonts.addEventListener("loadingdone", update);
    void document.fonts.ready.then(update);
    update();
    return () => {
      disposed = true;
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", update);
    };
  }, [mobile, section, text]);

  const content = <><span className={styles.text}>{text}</span><span className={styles.chevron}><ChevronDown aria-hidden /></span></>;
  return <div className={`${styles.detail} ${className}`} data-profile-hero-detail={label} data-overflow={overflow} data-can-jump={mobile || !!section}>
    <span ref={measure} className={styles.measure} aria-hidden>{text}</span>
    <p className={`${styles.text} ${styles.copy}`}>{text}</p>
    {overflow && (mobile ? <button ref={trigger} type="button" className={styles.jump} aria-haspopup="dialog" aria-expanded={open}
      aria-controls={open ? id : undefined} aria-label={`View all ${label}`} onClick={() => setOpen(true)}>{content}</button>
      : section && <a className={styles.jump} href={`#${section}`} title={actionLabel} aria-label={`${text}. ${actionLabel}.`}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(section, event.detail === 0);
      }}>
      {content}
    </a>)}
    <AnimatePresence>{mobile && open && <DoctorDetailsSheet id={id} title={title} triggerRef={trigger} onClose={() => setOpen(false)}>
      <ul className={sheetStyles.expertiseList}>{items.map((item, index) => <li key={`${index}-${item}`}><span className={profileStyles.readingText}>{item}</span></li>)}</ul>
    </DoctorDetailsSheet>}</AnimatePresence>
  </div>;
}
