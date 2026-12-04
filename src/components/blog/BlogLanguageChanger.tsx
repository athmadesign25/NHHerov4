"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, Globe, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./BlogLanguageChanger.module.css";

export interface LanguageOption {
  code: string;
  label: string;
  native: string;
}

export const BLOG_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिंदी" },
  { code: "bn", label: "Bangla", native: "বাংলা" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
];

// Shared language store so hero and sticky breadcrumb switchers stay in sync on reading pages
let activeLanguage: LanguageOption = BLOG_LANGUAGES[0];
const languageListeners = new Set<() => void>();

function subscribeLanguage(listener: () => void) {
  languageListeners.add(listener);
  return () => {
    languageListeners.delete(listener);
  };
}

function getLanguageSnapshot() {
  return activeLanguage;
}

function getServerLanguageSnapshot() {
  return BLOG_LANGUAGES[0];
}

function setSharedLanguage(lang: LanguageOption) {
  activeLanguage = lang;
  languageListeners.forEach((listener) => listener());
}

interface BlogLanguageChangerProps {
  theme?: "dark" | "light";
  variant?: "hero" | "sticky" | "default";
  onLanguageChange?: (lang: LanguageOption) => void;
}

export default function BlogLanguageChanger({
  theme = "dark",
  variant = "default",
  onLanguageChange,
}: BlogLanguageChangerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    openUpward: boolean;
    darkSticky: boolean;
  } | null>(null);
  const selectedLang = useSyncExternalStore(
    subscribeLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const computeMenuPosition = useCallback(() => {
    const triggerEl = containerRef.current;
    if (!triggerEl || typeof window === "undefined") return;
    const rect = triggerEl.getBoundingClientRect();
    const menuWidth = 180;
    const estimatedHeight = 248;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const preferredLeft = variant === "hero" ? rect.left : rect.right - menuWidth;
    const clampedLeft = Math.max(12, Math.min(preferredLeft, window.innerWidth - menuWidth - 12));
    const darkSticky = document.documentElement.dataset.navThemeActive === "dark";

    setMenuPosition(
      openUpward
        ? {
            bottom: Math.max(12, window.innerHeight - rect.top + 6),
            left: clampedLeft,
            openUpward: true,
            darkSticky,
          }
        : {
            top: Math.max(12, rect.bottom + 6),
            left: clampedLeft,
            openUpward: false,
            darkSticky,
          }
    );
  }, [variant]);

  // Close when clicking outside trigger or portal menu
  useEffect(() => {
    if (!isOpen) return;
    computeMenuPosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleViewportChange = () => {
      computeMenuPosition();
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleViewportChange, { passive: true });
    window.addEventListener("resize", handleViewportChange, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleViewportChange);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [isOpen, computeMenuPosition]);

  const handleSelect = (lang: LanguageOption) => {
    setSharedLanguage(lang);
    setIsOpen(false);
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
  };

  const variantClass =
    variant === "hero"
      ? styles.variantHero
      : variant === "sticky"
      ? styles.variantSticky
      : "";

  const effectiveThemeClass =
    menuPosition?.darkSticky && variant === "sticky"
      ? styles.themeDark
      : theme === "light"
      ? styles.themeLight
      : styles.themeDark;

  return (
    <div
      ref={containerRef}
      className={`${styles.changerWrapper} ${theme === "light" ? styles.themeLight : styles.themeDark} ${variantClass}`}
    >
      {/* Trigger Button */}
      <button
        type="button"
        className={`${styles.triggerBtn} ${isOpen ? styles.triggerBtnActive : ""}`}
        onClick={() => {
          if (!isOpen) computeMenuPosition();
          setIsOpen((prev) => !prev);
        }}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`Select language, currently ${selectedLang.label}`}
      >
        <Globe size={variant === "sticky" ? 13 : 15} className={styles.globeIcon} aria-hidden="true" />
        <span className={styles.langLabel}>{selectedLang.label}</span>
        {isOpen ? (
          <ChevronUp size={variant === "sticky" ? 13 : 15} className={styles.chevronIcon} aria-hidden="true" />
        ) : (
          <ChevronDown size={variant === "sticky" ? 13 : 15} className={styles.chevronIcon} aria-hidden="true" />
        )}
      </button>

      {/* Viewport-Portaled Dropdown Menu — never clipped by overflow:hidden heroes */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && menuPosition && (
              <motion.div
                ref={menuRef}
                initial={{ opacity: 0, y: menuPosition.openUpward ? 6 : -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: menuPosition.openUpward ? 6 : -6, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className={`${styles.dropdownMenu} ${styles.dropdownPortal} ${effectiveThemeClass} ${variantClass}`}
                style={{
                  position: "fixed",
                  top: menuPosition.top,
                  bottom: menuPosition.bottom,
                  left: menuPosition.left,
                  right: "auto",
                }}
                role="listbox"
                tabIndex={-1}
              >
                {BLOG_LANGUAGES.map((lang) => {
                  const isSelected = selectedLang.code === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      className={`${styles.optionBtn} ${isSelected ? styles.optionActive : ""}`}
                      onClick={() => handleSelect(lang)}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className={styles.optionTextCol}>
                        <span className={styles.primaryText}>{lang.label}</span>
                        {lang.native !== lang.label && (
                          <span className={styles.nativeSubtext}>{lang.native}</span>
                        )}
                      </div>
                      {isSelected && <Check size={14} className={styles.checkIcon} aria-hidden="true" />}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
