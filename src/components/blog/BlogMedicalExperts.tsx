"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionValue } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import styles from "./BlogMedicalExperts.module.css";

interface ExpertDoctor {
  name: string;
  speciality: string;
  experience: string;
  hospital: string;
  image: string;
  articlesCount: number;
}

interface BlogMedicalExpertsProps {
  scrollYProgress?: MotionValue<number>;
}

const EXPERT_DOCTORS: ExpertDoctor[] = [
  {
    name: "Dr. Devi Prasad Shetty",
    speciality: "Chairman & Senior Cardiac Surgeon",
    experience: "35+ Years Experience",
    hospital: "Narayana Institute of Cardiac Sciences, Bangalore",
    image: "/doctor_patient.png",
    articlesCount: 14,
  },
  {
    name: "Dr. Arun Krishnan",
    speciality: "Director - Medical Oncology",
    experience: "18+ Years Experience",
    hospital: "Mazumdar Shaw Medical Centre, Bangalore",
    image: "/assets/doctor_1.png",
    articlesCount: 11,
  },
  {
    name: "Dr. Gourav Goyal",
    speciality: "Consultant Neurologist & Stroke Specialist",
    experience: "15+ Years Experience",
    hospital: "Narayana Multispeciality Hospital, Bangalore",
    image: "/assets/doctor_1.png",
    articlesCount: 9,
  },
  {
    name: "Dr. Kavita Reddy",
    speciality: "Senior Consultant - Nephrology & Renal Care",
    experience: "16+ Years Experience",
    hospital: "Narayana Health City, Bangalore",
    image: "/assets/doctor_1.png",
    articlesCount: 8,
  },
];

export default function BlogMedicalExperts(_props: BlogMedicalExpertsProps) {
  const doctorsTrackRef = React.useRef<HTMLDivElement>(null);
  useCarouselPeekHint(doctorsTrackRef, EXPERT_DOCTORS.length);

  return (
    <section id="doctors" className={styles.expertsSection} data-nav-theme="light">
      <div className={styles.container}>
        {/* Section Header (Centered Consistency) */}
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <TextSweepEffect
              words={["Authored & Verified by Leading Medical Experts"]}
              sweepMs={1400}
              finalColor="var(--color-text)"
            />
          </h2>
          <p className={styles.sectionSubtitle}>
            Every health guide, symptom breakdown, and treatment explanation on Narayana Health is written or clinically reviewed by senior department heads, surgeons, and specialists.
          </p>
        </div>

        {/* Doctor Cards Grid (Exact refDoctorCard style) */}
        <div ref={doctorsTrackRef} className={styles.doctorsGrid}>
          {EXPERT_DOCTORS.map((doc, idx) => (
            <motion.div
              key={doc.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={styles.refDoctorCard}
            >
              <Image
                src={doc.image}
                alt={doc.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className={styles.refDocFullImage}
              />
              <div className={styles.refDocFullGradient} />

              <div className={styles.refDocOverlayContent}>
                <div className={styles.refDocBottomFlex}>
                  <div className={styles.refDocTextCol}>
                    <h3 className={styles.refDocName} title={doc.name}>
                      {doc.name}
                    </h3>
                    <div className={styles.refDocSpecialty}>{doc.speciality}</div>
                    <div className={styles.refDocExpRow}>
                      <span>{doc.experience}</span>
                    </div>
                    <div className={styles.refDocHospital} title={doc.hospital}>
                      {doc.hospital}
                    </div>
                  </div>

                  <Link href="/doctors" className={styles.refBookBtnWhite}>
                    Consult
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Centered Clickable Text CTA (Clean Text Only, No Button Frame or Arrow) */}
        <div className={styles.centerActionWrap}>
          <Link href="/doctors" className={styles.viewAllTextLink}>
            <span>View All Specialists</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

