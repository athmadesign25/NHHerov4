"use client";

import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import styles from "./BlogCtaBanner.module.css";
import sectionButton from "@/components/ui/SectionButton.module.css";

export interface BlogCtaBannerProps {
  children?: React.ReactNode;
  content?: React.ReactNode;
  compact?: boolean;
  id?: string;
  bg?: "white" | "dark" | "transparent";
  navTheme?: "light" | "dark";
  noPaddingTop?: boolean;
  /** Retained for existing callers; standardized banners omit the eyebrow. */
  eyebrow?: string | null;
  eyebrowIcon?: React.ReactNode;

  title?: string;
  sweepTitle?: boolean;
  subtitle?: string;
  primaryBtn?: {
    href?: string;
    onClick?: () => void;
    text: string;
    icon?: React.ReactNode;
  };
  secondaryBtn?: {
    href?: string;
    onClick?: () => void;
    text: string;
    icon?: React.ReactNode;
  } | null;
  phoneText?: string;
  phoneMobileLabel?: string;
  phoneHref?: string;
  className?: string;
  sectionActions?: boolean;
}

export default function BlogCtaBanner({
  children, content, compact = false, id = "consultation",
  bg = "white",
  navTheme = bg === "white" ? "light" : "dark",
  noPaddingTop = false,

  title,
  sweepTitle = false,
  subtitle,
  primaryBtn,
  secondaryBtn,
  phoneText,
  phoneMobileLabel,
  phoneHref = "tel:18003090309",
  className,
  sectionActions = false,
}: BlogCtaBannerProps) {
  const pathname = usePathname() || "/";

  const defaults = useMemo(() => {
    if (pathname.startsWith("/symptoms")) {
      return {
        title: "Consult a Narayana Health Specialist Today",
        subtitle:
          "Early clinical evaluation ensures accurate diagnosis and faster recovery. Connect with our experienced specialists across 30+ super-specialities.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: "/diagnostics", text: "Explore Lab Tests" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call 24×7 Helpline",
      };
    }
    if (pathname.startsWith("/diseases") || pathname.startsWith("/disease")) {
      return {
        title: "Connect with a Narayana Health Specialist Today",
        subtitle:
          "Get comprehensive diagnostic evaluation, second opinions, and evidence-based treatment plans from our multidisciplinary clinical teams.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: "/treatments", text: "Explore Treatments" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call 24×7 Helpline",
      };
    }
    if (pathname.startsWith("/treatments") || pathname.startsWith("/procedures")) {
      return {
        title: "Plan Your Procedure with Leading Specialists",
        subtitle:
          "Speak with our senior surgeons and care coordinators for procedure guidance, second opinions, and personalized recovery pathways.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: "/hospitals-clinics", text: "Explore Care Centres" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call Surgical Helpline",
      };
    }
    if (pathname.startsWith("/diagnostics") || pathname.startsWith("/lab-tests")) {
      return {
        title: "Book a Diagnostic Test or Consult a Specialist",
        subtitle:
          "High-precision imaging, pathology, and preventive health screenings with rapid turnaround times and specialist clinical review.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: healthCatalogueEntry("package"), text: "Explore Health Packages" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call Diagnostics Desk",
      };
    }
    if (pathname.startsWith("/specialities")) {
      return {
        title: "Connect with a Narayana Health Specialist Today",
        subtitle:
          "Whether you need a primary clinical consultation, second opinion, or specialized surgical care — our 4,500+ specialists are here for you.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: "/hospitals-clinics", text: "Explore Hospitals" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call 24×7 Helpline",
      };
    }
    if (pathname.startsWith("/hospitals")) {
      return {
        title: "Find a Specialist at a Hospital Near You",
        subtitle:
          "Access 24×7 emergency care, state-of-the-art ICUs, and senior consultants across our accredited hospital network.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: "/specialities", text: "Explore Specialities" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call 24×7 Emergency",
      };
    }
    if (pathname.startsWith("/book-an-appointment") || pathname.startsWith("/doctors")) {
      return {
        title: "Need Help Finding the Right Specialist?",
        subtitle:
          "Our care coordinators can help you choose the right specialist, compare hospital units, and schedule an in-person or video consultation.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: "/specialities", text: "Explore Specialities" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call Booking Helpline",
      };
    }
    if (pathname.startsWith("/blog") || pathname.startsWith("/articles")) {
      return {
        title: "Connect with a Narayana Health Specialist Today",
        subtitle:
          "Whether you are seeking a primary clinical opinion, advanced surgery evaluation, or preventive screening — our specialists are here to guide you.",
        primary: { href: "/book-an-appointment", text: "Find a Specialist" },
        secondary: { href: healthCatalogueEntry("package"), text: "Explore Health Packages" },
        phoneDesktop: "Call 24×7: 1800 309 0309",
        phoneMobile: "Call 24×7 Helpline",
      };
    }
    return {
      title: "Connect with a Narayana Health Specialist Today",
      subtitle:
        "Whether you are seeking a primary clinical opinion, advanced surgery evaluation, or specialized preventive health screening — our 4,500+ world-class consultants are here for you.",
      primary: { href: "/book-an-appointment", text: "Find a Specialist" },
      secondary: { href: healthCatalogueEntry("package"), text: "Explore Health Packages" },
      phoneDesktop: "Call 24×7: 1800 309 0309",
      phoneMobile: "Call 24×7 Helpline",
    };
  }, [pathname]);

  const resolvedTitle = title || defaults.title;
  const resolvedSubtitle = subtitle || defaults.subtitle;
  const resolvedPrimaryBtn: { href?: string; onClick?: () => void; text: string; icon?: React.ReactNode } =
    primaryBtn || defaults.primary;
  const resolvedSecondaryBtn: { href?: string; onClick?: () => void; text: string; icon?: React.ReactNode } | null =
    secondaryBtn !== undefined ? secondaryBtn : defaults.secondary;
  const resolvedPhoneDesktop = phoneText || defaults.phoneDesktop;
  const resolvedPhoneMobile = phoneMobileLabel || defaults.phoneMobile;
  const primaryClass = sectionActions
    ? (resolvedPrimaryBtn.href?.startsWith("tel:") ? sectionButton.emergency : sectionButton.dark)
    : styles.primaryBtn;
  const secondaryClass = sectionActions ? sectionButton.dark : styles.secondaryBtn;

  const bgClass =
    bg === "dark"
      ? styles.bgDark
      : bg === "transparent"
      ? styles.bgTransparent
      : styles.bgWhite;

  return (
    <section
      id={id}
      className={`${styles.ctaSection} ${bgClass} ${noPaddingTop ? styles.noPaddingTop : ""} ${compact ? styles.compact : ""} ${className || ""}`}
      data-nav-theme={navTheme}
    >
      <div className={styles.container}>
        <div className={styles.ctaCard}>
          {/* Subtle Ambient Radial Glow */}
          <div className={styles.glowRadial} />

          {content ?? <div className={styles.cardContent}>
            <h2 className={styles.ctaTitle}>
              {sweepTitle ? <TextSweepEffect words={[resolvedTitle]} sweepMs={1200} finalColor="var(--white)" /> : resolvedTitle}
            </h2>

            <p className={styles.ctaSubtitle}>{resolvedSubtitle}</p>

            {children ?? (
            <div className={styles.actionsRow}>
              {resolvedPrimaryBtn && (
                resolvedPrimaryBtn.onClick ? (
                  <button type="button" onClick={resolvedPrimaryBtn.onClick} className={primaryClass}>
                    {resolvedPrimaryBtn.icon}
                    <span>{resolvedPrimaryBtn.text}</span>
                  </button>
                ) : resolvedPrimaryBtn.href && /^(mailto:|tel:|https?:)/.test(resolvedPrimaryBtn.href) ? (
                  <a href={resolvedPrimaryBtn.href} className={primaryClass}>
                    {resolvedPrimaryBtn.icon}
                    <span>{resolvedPrimaryBtn.text}</span>
                  </a>
                ) : (
                  <Link href={resolvedPrimaryBtn.href || "/book-an-appointment"} className={primaryClass}>
                    <span>{resolvedPrimaryBtn.text}</span>
                  </Link>
                )
              )}

              {resolvedSecondaryBtn && (
                resolvedSecondaryBtn.onClick ? (
                  <button type="button" onClick={resolvedSecondaryBtn.onClick} className={secondaryClass}>
                    <span>{resolvedSecondaryBtn.text}</span>
                  </button>
                ) : resolvedSecondaryBtn.href && /^(mailto:|tel:|https?:)/.test(resolvedSecondaryBtn.href) ? (
                  <a href={resolvedSecondaryBtn.href} className={secondaryClass}>
                    <span>{resolvedSecondaryBtn.text}</span>
                  </a>
                ) : (
                  <Link href={resolvedSecondaryBtn.href || "/book-an-appointment"} className={secondaryClass}>
                    <span>{resolvedSecondaryBtn.text}</span>
                  </Link>
                )
              )}
            </div>
            )}
          </div>}
        </div>
      </div>
    </section>
  );
}
