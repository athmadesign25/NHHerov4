"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionValue } from "framer-motion";
import { Clock } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import styles from "./BlogMedicalExperts.module.css";

interface Doctor {
  id: string;
  name: string;
  spec: string;
  exp: string;
  loc: string;
  img: string;
}

interface BlogMedicalExpertsProps {
  scrollYProgress?: MotionValue<number>;
}

const EXPERT_DOCTORS: Doctor[] = [
  {
    id: "dr-arun-krishnan",
    name: "Dr. Arun Krishnan",
    spec: "Haemato-Oncology & BMT",
    exp: "20 years of experience",
    loc: "Mazumdar Shaw Medical Centre, Bengaluru",
    img: "/assets/hero_doctor.png",
  },
  {
    id: "dr-akshita-singh",
    name: "Dr. Akshita Singh",
    spec: "Breast Oncology & Oncoplastic Surgery",
    exp: "16 years of experience",
    loc: "Narayana Multispeciality Hospital, HSR Layout, Bengaluru",
    img: "/assets/doctor_1.png",
  },
  {
    id: "dr-rajiv-menon",
    name: "Dr. Rajiv Menon",
    spec: "Gastrointestinal Oncology",
    exp: "22 years of experience",
    loc: "Narayana Health City, Bommasandra, Bengaluru",
    img: "/assets/doctor_2.png",
  },
  {
    id: "dr-priya-sharma",
    name: "Dr. Priya Sharma",
    spec: "Radiation Oncology",
    exp: "15 years of experience",
    loc: "Narayana Multispeciality Hospital, Whitefield, Bengaluru",
    img: "/assets/doctor_3.png",
  },
  {
    id: "dr-abhinandan-s-punit",
    name: "Dr. Abhinandan S. Punit",
    spec: "Surgical Oncology & Reconstruction",
    exp: "28+ years of experience",
    loc: "Mazumdar Shaw Cancer Centre, Bengaluru",
    img: "/doctors/doc_vivek.jpg",
  },
  {
    id: "dr-bagirath-raghuraman",
    name: "Dr. Bagirath Raghuraman",
    spec: "Senior Consultant Medical Services",
    exp: "24 years of experience",
    loc: "Narayana Health City, Bengaluru",
    img: "/assets/doctor_2.png",
  },
];

export default function BlogMedicalExperts({ scrollYProgress }: BlogMedicalExpertsProps) {
  const doctorsTrackRef = useRef<HTMLDivElement>(null);
  const doctorCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeDoctorIndex, setActiveDoctorIndex] = useState<number>(0);

  const isMouseDownRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragScrollLeftRef = useRef<number>(0);
  const hasDraggedRef = useRef<boolean>(false);
  const touchStartXRef = useRef<number | null>(null);

  const scrollToDoctor = (index: number) => {
    setActiveDoctorIndex(index);
    const card = doctorCardRefs.current[index];
    if (card && doctorsTrackRef.current) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  };

  const handleDoctorScroll = () => {
    const track = doctorsTrackRef.current;
    if (!track) return;
    const trackCenter = track.scrollLeft + track.offsetWidth / 2;
    let closestIndex = 0;
    let minDiff = Infinity;
    doctorCardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const diff = Math.abs(cardCenter - trackCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setActiveDoctorIndex(closestIndex);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!doctorsTrackRef.current) return;
    isMouseDownRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.pageX - doctorsTrackRef.current.offsetLeft;
    dragScrollLeftRef.current = doctorsTrackRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current || !doctorsTrackRef.current) return;
    const x = e.pageX - doctorsTrackRef.current.offsetLeft;
    const walk = x - dragStartXRef.current;
    if (Math.abs(walk) > 6) {
      hasDraggedRef.current = true;
    }
    doctorsTrackRef.current.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (isMouseDownRef.current && hasDraggedRef.current) {
      handleDoctorScroll();
    }
    isMouseDownRef.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (deltaX < -45) {
      scrollToDoctor(Math.min(EXPERT_DOCTORS.length - 1, activeDoctorIndex + 1));
    } else if (deltaX > 45) {
      scrollToDoctor(Math.max(0, activeDoctorIndex - 1));
    }
    touchStartXRef.current = null;
  };

  return (
    <section
      id="doctors"
      className={styles.doctorsSection}
      data-nav-theme="light"
      style={{ background: "var(--white)", position: "relative" }}
    >
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} style={{ color: "var(--color-text)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", overflow: "hidden" }}>
              <span aria-live="polite" style={{ position: "relative", display: "inline" }}>
                <TextSweepEffect
                  words={["Authored & Verified by Leading Medical Experts"]}
                  sweepMs={1400}
                  finalColor="var(--color-text, #0f172a)"
                />
              </span>
            </div>
          </h2>
          <p className={styles.sectionDesc} style={{ color: "var(--color-text-secondary)" }}>
            Every health guide, symptom breakdown, and treatment explanation on Narayana Health is written or clinically reviewed by senior department heads, surgeons, and specialists.
          </p>
        </div>
      </div>

      <motion.div
        ref={doctorsTrackRef}
        className={styles.doctorsGridWrapper}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, delay: 0.2 }}
        onScroll={handleDoctorScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className={styles.refDoctorsGrid}>
          {EXPERT_DOCTORS.map((doc, i) => (
            <div
              key={doc.id || i}
              ref={(el) => {
                doctorCardRefs.current[i] = el;
              }}
              className={styles.refDoctorCard}
            >
              <Image
                src={doc.img}
                alt={doc.name}
                fill
                className={styles.refDocFullImage}
                sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, (max-width: 1440px) 33vw, 25vw"
              />
              <div className={styles.refDocFullGradient} />

              <div className={styles.refDocOverlayContent}>
                <div className={styles.refDocBottomFlex}>
                  <div className={styles.refDocTextCol}>
                    <h3 className={`${styles.refDocName} ${styles.refDocNameMultiLine}`} title={doc.name}>
                      {doc.name}
                    </h3>
                    <div className={styles.refDocSpecialty} title={doc.spec}>
                      {doc.spec}
                    </div>
                    <div className={styles.refDocExpRow}>
                      <Clock size={12} className={styles.refDocExpIcon} />
                      <span>{doc.exp}</span>
                    </div>
                    <div className={`${styles.refDocHospital} ${styles.refDocHospitalSingleLine}`} title={doc.loc}>
                      {doc.loc}
                    </div>
                  </div>

                  <Link
                    href={`/doctors/${doc.id}`}
                    className={styles.refBookBtnWhite}
                    onClick={(e) => {
                      if (hasDraggedRef.current) {
                        e.preventDefault();
                      }
                    }}
                  >
                    Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Responsive Carousel Controls (< 768px) - Patient Stories Nav Dots style */}
      <div className={styles.doctorCarouselControls}>
        <div className={styles.doctorCarouselDots} role="tablist" aria-label="Doctors carousel pagination">
          {EXPERT_DOCTORS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeDoctorIndex === idx}
              aria-label={`Doctor ${idx + 1} of ${EXPERT_DOCTORS.length}`}
              className={`${styles.doctorCarouselDot} ${activeDoctorIndex === idx ? styles.doctorActiveDot : ""}`}
              onClick={() => scrollToDoctor(idx)}
            />
          ))}
        </div>
      </div>

      <motion.div
        className={styles.doctorsViewMoreWrapper}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link href="/doctors" className={styles.secondaryButton}>
            View all
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
