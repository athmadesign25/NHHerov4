"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, RefreshCw } from "lucide-react";
import { NH_HELPLINE } from "@/lib/contact";
import styles from "./NHSearchExperience.module.css";
import { DoctorCardData, ProximityTier, parseLocationSelection } from "./searchData";
import type { PagePulseContext } from "./pageContext";
import SearchDoctorCard from "./SearchDoctorCard";
import PulseAIAvatar from "./PulseAIAvatar";

interface PrimaryResultsProps {
  visitMode?: "video" | "hospital";
  doctors: DoctorCardData[];
  totalDoctors?: number;
  selectedLocation: string;
  proximityMessage?: string;
  proximityTier?: ProximityTier;
  query: string;
  relatedSpecialties?: string[];
  pageContext?: PagePulseContext;
  pulseRecommendationText?: string;
  onAskPulse?: (customText?: string) => void;
  isPulseExpanded?: boolean;
  onTogglePulseExpand?: (expanded: boolean) => void;
  hidePulse?: boolean;
  status?: "success" | "empty" | "error";
  errorMessage?: string;
  onRetry?: () => void;
  onSelectSpecialty?: (specialty: string) => void;
}

type WordToken = { text: string; isBold: boolean };

function tokenizeSentence(segments: Array<{ text: string; bold?: boolean }>): WordToken[] {
  const tokens: WordToken[] = [];
  for (const seg of segments) {
    for (const word of seg.text.split(/\s+/).filter(Boolean)) {
      tokens.push({ text: word, isBold: Boolean(seg.bold) });
    }
  }
  return tokens;
}

function buildEmpatheticSummaryTokens(params: {
  query: string;
  location: string;
  relatedSpecialties?: string[];
  doctors: DoctorCardData[];
  pageContext?: PagePulseContext;
}): WordToken[] {
  const rawQuery = params.query.trim();
  const lower = rawQuery.toLowerCase();
  const { city, area } = parseLocationSelection(params.location || "Bangalore");
  const placeLabel = area ? `${area}, ${city}` : city;
  const specList = (params.relatedSpecialties ?? []).filter(Boolean);
  const topSpecs = specList.slice(0, 2).join(" and ");
  const isSingleDoc = params.doctors.length === 1;

  // 0. Opened from a detail/content page FAB (page-aware summary + doctor finder intro)
  if (params.pageContext && rawQuery.toLowerCase() === params.pageContext.searchTopic.toLowerCase()) {
    return tokenizeSentence([
      { text: "Reading about" },
      { text: `${params.pageContext.title}?`, bold: true },
      { text: "Here" },
      { text: isSingleDoc ? "is a matched" : "are our matched" },
      { text: topSpecs || params.doctors[0]?.speciality || "specialist", bold: true },
      { text: isSingleDoc ? "doctor near" : "doctors near" },
      { text: placeLabel, bold: true },
      { text: "— or ask Pulse below to summarize this page." },
    ]);
  }

  // 1. Headache / Migraine / Vertigo
  if (/headache|migraine|head\s*pain|vertigo|dizz/.test(lower)) {
    const symptom = lower.includes("migraine")
      ? "migraines"
      : lower.includes("vertigo") || lower.includes("dizz")
        ? "dizziness"
        : "a headache";
    return tokenizeSentence([
      { text: "Sorry you’re dealing with" },
      { text: `${symptom}`, bold: true },
      { text: "— it can really disrupt your day. Related to this, we’d suggest consulting our" },
      { text: topSpecs || "Neurology and General Medicine", bold: true },
      { text: "specialists near" },
      { text: `${placeLabel}.`, bold: true },
    ]);
  }

  // 2. Chest pain / Breathlessness / Palpitations
  if (/chest\s*pain|chest\s*tight|palpitation|breathless|shortness of breath/.test(lower)) {
    return tokenizeSentence([
      { text: "We understand chest discomfort can feel worrying. We’d recommend consulting our" },
      { text: "Cardiology", bold: true },
      { text: "specialists near" },
      { text: placeLabel, bold: true },
      { text: "promptly so they can evaluate you safely." },
    ]);
  }

  // 3. Cardiac / Heart
  if (/\bcardio(?:\b|log|thoracic|vascular)|cardiac|\bheart\b|angio|ecg|bypass/.test(lower)) {
    return tokenizeSentence([
      { text: "Looking after your heart matters. Here" },
      { text: isSingleDoc ? "is our recommended" : "are our recommended" },
      { text: "Cardiology & Cardiac Surgery", bold: true },
      { text: isSingleDoc ? "specialist near" : "specialists near" },
      { text: placeLabel, bold: true },
      { text: "along with related care options." },
    ]);
  }

  // 4. Knee / Joint / Back / Spine / Bone / Ortho
  if (/knee|joint|back\s*pain|spine|neck\s*pain|shoulder|arthritis|ortho|bone|fracture/.test(lower)) {
    const issue = lower.includes("knee")
      ? "knee pain"
      : lower.includes("back")
        ? "back pain"
        : lower.includes("joint")
          ? "joint pain"
          : "bone or joint discomfort";
    return tokenizeSentence([
      { text: "Dealing with" },
      { text: issue, bold: true },
      { text: "can make everyday movement tough. We’d suggest starting with our" },
      { text: "Orthopaedics & Joint Care", bold: true },
      { text: "specialists near" },
      { text: `${placeLabel}.`, bold: true },
    ]);
  }

  // 5. Fever / Cough / Cold / Throat / Viral
  if (/fever|cough|cold|throat|viral|flu|fatigue|weakness/.test(lower)) {
    return tokenizeSentence([
      { text: "Feeling unwell is never easy. For" },
      { text: `${rawQuery},`, bold: true },
      { text: "we’d suggest consulting our" },
      { text: topSpecs || "Internal Medicine", bold: true },
      { text: "specialists near" },
      { text: placeLabel, bold: true },
      { text: "to help you recover quickly." },
    ]);
  }

  // 6. Stomach / Acidity / Digestion / Liver
  if (/stomach|abdom|acidity|gastric|nausea|digest|liver|gastro/.test(lower)) {
    return tokenizeSentence([
      { text: "Stomach discomfort can quickly affect your routine. We’d recommend our" },
      { text: topSpecs || "Gastroenterology", bold: true },
      { text: "specialists near" },
      { text: placeLabel, bold: true },
      { text: "for a clear diagnosis and relief." },
    ]);
  }

  // 7. Cancer / Oncology
  if (/cancer|oncol|tumor|tumour|chemo|biopsy|lump/.test(lower)) {
    return tokenizeSentence([
      { text: "Navigating cancer care can feel overwhelming — you don’t have to do it alone. Here are our" },
      { text: "Oncology", bold: true },
      { text: "specialists near" },
      { text: placeLabel, bold: true },
      { text: "ready to guide your next steps." },
    ]);
  }

  // 8. Child / Paediatrics
  if (/child|baby|infant|kid|pediatric|paediatric/.test(lower)) {
    return tokenizeSentence([
      { text: "When it comes to your child’s health, timely reassurance matters. Here are our" },
      { text: "Paediatrics", bold: true },
      { text: "specialists near" },
      { text: `${placeLabel}.`, bold: true },
    ]);
  }

  // 9. Doctor name lookup
  const looksLikeDoctor =
    lower.startsWith("dr") ||
    params.doctors.some((d) => {
      const cleanName = d.name.toLowerCase().replace(/^dr\.?\s*/i, "");
      return rawQuery.length >= 4 && cleanName.includes(lower);
    });
  if (looksLikeDoctor && rawQuery) {
    return tokenizeSentence([
      { text: "Here’s who we found for" },
      { text: rawQuery, bold: true },
      { text: "in" },
      { text: placeLabel, bold: true },
      { text: "— you can review locations, consultation modes, and book directly below." },
    ]);
  }

  // 10. Generic symptom phrasing ("pain", "ache", "i have...", "swelling", "bleeding", etc.)
  if (/pain|ache|swell|itch|rash|bleed|burn|numb|i have|suffering|feeling/.test(lower) && rawQuery) {
    return tokenizeSentence([
      { text: "Sorry you’re experiencing" },
      { text: rawQuery, bold: true },
      { text: "— we’re here to help. Based on this, we’d suggest consulting our" },
      { text: topSpecs || params.doctors[0]?.speciality || "specialist", bold: true },
      { text: "team near" },
      { text: `${placeLabel}.`, bold: true },
    ]);
  }

  // 11. Default warm, helpful guidance
  return tokenizeSentence([
    { text: "Here to help you find the right care" },
    ...(rawQuery ? [{ text: "for" }, { text: `${rawQuery}.`, bold: true }] : [{ text: "today." }]),
    { text: "Below" },
    { text: isSingleDoc ? "is our recommended" : "are our recommended" },
    { text: topSpecs || params.doctors[0]?.speciality || "Narayana Health", bold: true },
    { text: isSingleDoc ? "specialist near" : "specialists near" },
    { text: `${placeLabel}.`, bold: true },
  ]);
}

export default function PrimaryResults({
  visitMode,
  doctors,
  totalDoctors,
  selectedLocation,
  proximityMessage,
  proximityTier,
  query,
  relatedSpecialties,
  pageContext,
  pulseRecommendationText,
  onAskPulse,
  status = "success",
  errorMessage,
  onRetry,
  onSelectSpecialty,
}: PrimaryResultsProps) {
  const [pulsePrompt, setPulsePrompt] = useState("");

  // Construct empathetic word tokens for word-by-word reveal
  const wordsToAnimate = React.useMemo(() => {
    if (pulseRecommendationText) {
      return pulseRecommendationText.split(" ").map((w) => ({ text: w, isBold: false }));
    }

    return buildEmpatheticSummaryTokens({
      query,
      location: selectedLocation,
      relatedSpecialties,
      doctors,
      pageContext,
    });
  }, [pulseRecommendationText, query, selectedLocation, relatedSpecialties, doctors, pageContext]);

  const displayDoctors = visitMode ? doctors : doctors.slice(0, 8);

  const displayedCount = displayDoctors.length;
  const totalCount = totalDoctors ?? (displayedCount === 1 ? 1 : displayedCount <= 3 ? displayedCount : 24);

  // Determine if results context is video consultations (e.g. no in-person NH care within 100 km)
  const isVideoContext =
    proximityTier === "videoOnly" ||
    Boolean(proximityMessage?.toLowerCase().includes("video consultations"));

  // ── ERROR STATE (Simulation trigger: 'XZ' or network failure) ──
  if (status === "error") {
    return (
      <div className={styles.openEmptyWrapper}>
        <h2 className={styles.openEmptyTitle}>
          Directory temporarily unavailable
        </h2>
        <p className={styles.openEmptySub}>
          {errorMessage || "We're experiencing a temporary connection issue while searching our directory. Please try again or reach our 24/7 care desk."}
        </p>

        {/* Dual Actions: Retry Search + Ask Pulse AI */}
        <div className={styles.openErrorBtnRow}>
          <button
            type="button"
            className={styles.openRetryBtn}
            onClick={onRetry}
          >
            <RefreshCw size={15} />
            <span>Retry Search</span>
          </button>

          <button
            type="button"
            className={styles.openErrorPulseBtn}
            onClick={() => onAskPulse?.(`Help me find specialists in ${selectedLocation}`)}
          >
            <PulseAIAvatar size={20} />
            <span>Ask Pulse AI</span>
          </button>
        </div>

        {/* Minimal helpline */}
        <div className={styles.openHelplineRow}>
          <span>24/7 Helpline: {NH_HELPLINE.number} • Emergency: {NH_HELPLINE.emergencyNumber}</span>
        </div>
      </div>
    );
  }

  // ── EMPTY STATE (Zero doctors found or status === 'empty') ──
  if (status === "empty" || doctors.length === 0) {
    const popularDepartments = [
      "Cardiology",
      "Orthopaedics",
      "Neurology",
      "Pediatrics",
      "Oncology",
    ];

    const handlePulseSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const text = pulsePrompt.trim();
      if (text) {
        onAskPulse?.(text);
      } else {
        onAskPulse?.(query ? `Help me understand care options for ${query}` : undefined);
      }
    };

    return (
      <div className={styles.openEmptyWrapper}>
        {/* Simple, clear message directly in viewport without card */}
        <h2 className={styles.openEmptyTitle}>
          No matches found for &ldquo;{query}&rdquo;
        </h2>
        <p className={styles.openEmptySub}>
          We couldn&apos;t find an exact listing in {selectedLocation}. Let Pulse AI assist you:
        </p>

        {/* ── PULSE AI SEARCH BAR (Below Pulse / Text) ── */}
        <form
          className={styles.openPulseSearchBar}
          onSubmit={handlePulseSubmit}
        >
          <div className={styles.openPulseAvatarWrap}>
            <PulseAIAvatar size={28} isPulsing={true} />
          </div>
          <input
            type="text"
            className={styles.openPulseInput}
            value={pulsePrompt}
            onChange={(e) => setPulsePrompt(e.target.value)}
            placeholder={
              query
                ? `Ask Pulse AI about "${query}" or describe your symptoms...`
                : "Ask Pulse AI about symptoms, treatments or doctors..."
            }
            aria-label="Ask Pulse AI"
          />
          <button
            type="submit"
            className={styles.openPulseSubmitBtn}
            aria-label="Ask Pulse AI"
            title="Ask Pulse AI"
          >
            <ArrowRight size={17} />
          </button>
        </form>

        {/* Quick specialty chips - single harmonious row */}
        <div className={styles.openSpecialtiesRow}>
          {popularDepartments.map((dept) => (
            <button
              key={dept}
              type="button"
              className={styles.openSpecialtyChip}
              onClick={() => onSelectSpecialty?.(dept)}
            >
              <span>{dept}</span>
            </button>
          ))}
        </div>

        {/* Minimal clean helpline */}
        <div className={styles.openHelplineRow}>
          <span>24/7 Helpline: {NH_HELPLINE.number} • Emergency: {NH_HELPLINE.emergencyNumber}</span>
        </div>
      </div>
    );
  }

  const isSingleDoctor = doctors.length === 1;

  return (
    <div className={styles.primaryResultsSection}>
      {/* ── STAGE 1: Word-by-Word Word-Reveal Animated Clinical Summary ── */}
      {!visitMode && <motion.div
        key={query}
        className={styles.chatSummaryTextRow}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.035 } }
        }}
        initial="hidden"
        animate="visible"
      >
        <p className={styles.chatSummaryText}>
          {wordsToAnimate.map((word, idx) => (
            <motion.span
              key={idx}
              variants={{
                hidden: { opacity: 0, y: 3, filter: "blur(2px)" },
                visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.15 } }
              }}
              style={{ display: "inline-block", marginRight: "0.28em" }}
            >
              {word.isBold ? <strong>{word.text}</strong> : word.text}
            </motion.span>
          ))}
        </p>

        {displayedCount > 0 && (
          <motion.div
            className={styles.doctorCountSimpleRow}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.25 }}
          >
            <span className={styles.doctorCountSimpleText}>
              Showing {displayedCount} of {totalCount} {totalCount === 1 ? "doctor" : "doctors"}
            </span>
          </motion.div>
        )}
      </motion.div>}

      {/* ── Verified Doctor Cards Reveal (Single smooth entrance, zero post-load skeleton swap) ── */}
      <motion.div
        className={`${styles.refDoctorsGrid} ${isSingleDoctor ? styles.refDoctorsGridSingle : ""}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {displayDoctors.map(doctor => (
          <SearchDoctorCard
            key={doctor.id}
            doctor={doctor}
            selectedLocation={selectedLocation}
            visitMode={visitMode}
            isVideoContext={isVideoContext}
            single={isSingleDoctor}
          />
        ))}
      </motion.div>

      {/* Clean View all doctors Link */}
      {!visitMode && <div className={styles.refViewAllRow}>
        <Link
          href={`/doctors?q=${encodeURIComponent(query)}&city=${encodeURIComponent(selectedLocation)}`}
          className={styles.refViewAllLink}
        >
          <span>View all doctors ({doctors.length > 8 ? `${doctors.length}+` : doctors.length})</span>
          <ArrowRight size={13} />
        </Link>
      </div>}
    </div>
  );
}
