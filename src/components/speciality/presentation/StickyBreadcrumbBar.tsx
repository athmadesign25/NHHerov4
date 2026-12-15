"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Home, ChevronRight, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./StickyBreadcrumbBar.module.css";

export interface BreadcrumbSiblingPage {
  label: string;
  href: string;
  description?: string;
}

export interface BreadcrumbTitleOption {
  id: string;
  label: string;
  description?: string;
}

export const HEALTH_LIBRARY_SIBLING_PAGES: BreadcrumbSiblingPage[] = [
  {
    label: "Treatments & Procedures",
    href: "/treatments",
    description: "Surgical & clinical procedures",
  },
  {
    label: "Diseases & Conditions",
    href: "/diseases",
    description: "Medical conditions guide",
  },
  {
    label: "Symptoms Directory",
    href: "/symptoms",
    description: "Warning signs & evaluation",
  },
  {
    label: "Diagnostics & Lab Tests",
    href: "/diagnostics",
    description: "Scans, blood panels & NABL labs",
  },
  {
    label: "Health Articles & Guides",
    href: "/articles",
    description: "Doctor-reviewed medical insights",
  },
  {
    label: "Medical Specialities",
    href: "/specialities",
    description: "Explore clinical departments",
  },
  {
    label: "Find a Doctor",
    href: "/doctors",
    description: "Book appointments with specialists",
  },
];

function resolveParentHref(parentLabel?: string, explicitHref?: string): string {
  if (explicitHref) return explicitHref;
  const label = (parentLabel || "").toLowerCase();
  if (label.includes("blog") || label.includes("article")) return "/articles";
  if (label.includes("symptom")) return "/symptoms";
  if (label.includes("disease")) return "/diseases";
  if (label.includes("diagnostic")) return "/diagnostics";
  if (label.includes("hospital")) return "/hospitals-clinics";
  if (label.includes("specialit")) return "/specialities";
  if (label.includes("treatment") || label.includes("procedure")) return "/treatments";
  if (label.includes("csr")) return "/csr";
  if (label.includes("radio")) return "/community-radioprogram";
  return "/articles";
}

interface StickyBreadcrumbBarProps {
  currentTitle: string;
  parentLabel?: string;
  parentHref?: string;
  activeFilterLabel?: string | null;
  siblingPages?: BreadcrumbSiblingPage[];
  onScrollToTop?: () => void;
  showCurrentTitleSwitcher?: boolean;
  titleOptions?: BreadcrumbTitleOption[];
  activeTitleId?: string;
  onSelectTitleOption?: (id: string) => void;
}

/**
 * Sticky top breadcrumb navigation strip.
 * Lets scrolled users orient themselves with a clean breadcrumb path.
 * When titleOptions is provided (e.g. Treatments vs Procedures), renders a dropdown switcher.
 */
export default function StickyBreadcrumbBar({
  currentTitle,
  parentLabel = "Health Library",
  parentHref,
  activeFilterLabel = null,
  onScrollToTop,
  titleOptions,
  activeTitleId,
  onSelectTitleOption,
}: StickyBreadcrumbBarProps) {
  const [isMiddleExpanded, setIsMiddleExpanded] = useState(false);
  const [isTitleDropdownOpen, setIsTitleDropdownOpen] = useState(false);
  const titleDropdownRef = useRef<HTMLDivElement>(null);

  const hasParent = Boolean(parentLabel && parentLabel !== currentTitle);
  const hasTitleOptions = Boolean(titleOptions && titleOptions.length > 0);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!isTitleDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (titleDropdownRef.current && !titleDropdownRef.current.contains(e.target as Node)) {
        setIsTitleDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsTitleDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isTitleDropdownOpen]);

  return (
    <div className={styles.breadcrumbBar}>
      <div className={styles.breadcrumbInner}>
        <nav className={styles.pinnedBreadcrumbRow} aria-label="Pinned breadcrumb navigation">
          {/* Home link */}
          <Link
            href="/"
            className={`${styles.breadcrumbLink} ${styles.breadcrumbHomeLink}`}
            title="Narayana Health Home"
            aria-label="Back to Narayana Health Home"
          >
            <Home size={14} className={styles.breadcrumbHomeIcon} aria-hidden="true" />
            <span className={styles.breadcrumbHomeText}>Home</span>
          </Link>

          <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
          <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>

          {/* Collapsed mobile ellipsis trigger (for 3-level breadcrumbs: Home / Parent / CurrentPage) */}
          {!isMiddleExpanded && hasParent && (
            <>
              <button
                type="button"
                className={styles.breadcrumbEllipsisBtn}
                onClick={() => setIsMiddleExpanded(true)}
                aria-expanded={false}
                aria-label="Expand breadcrumb trail"
                title="Show more"
              >
                ...
              </button>
              <ChevronRight
                size={14}
                className={`${styles.breadcrumbChevron} ${styles.breadcrumbEllipsisChevron}`}
                aria-hidden="true"
              />
              <span
                className={`${styles.breadcrumbSlash} ${styles.breadcrumbEllipsisSlash}`}
                aria-hidden="true"
              >
                /
              </span>
            </>
          )}

          {/* Middle parent category label */}
          {hasParent && (
            <span
              className={`${styles.breadcrumbMiddleGroup} ${
                isMiddleExpanded ? styles.breadcrumbMiddleGroupExpanded : ""
              }`}
            >
              <button
                type="button"
                className={styles.breadcrumbParentBtn}
                onClick={() => {
                  if (parentHref) {
                    window.location.href = parentHref;
                  } else if (parentLabel === "Blog") {
                    window.location.href = "/blog";
                  } else if (parentLabel === "Health Library") {
                    window.location.href = "/articles";
                  } else if (parentLabel === "Our Specialities") {
                    window.location.href = "/specialities";
                  } else if (parentLabel === "Treatments & Procedures") {
                    window.location.href = "/procedures";
                  }
                }}
              >
                <span>{parentLabel}</span>
              </button>

              <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
              <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>
            </span>
          )}

          {/* Current Page Title (Clean breadcrumb item, or COE-style dropdown switcher if titleOptions provided) */}
          {hasTitleOptions ? (
            <div className={styles.programmeDropdownWrapper} ref={titleDropdownRef}>
              <div className={styles.breadcrumbCombinedDropdown}>
                <button
                  type="button"
                  className={`${styles.breadcrumbSelectedTabTrigger} ${isTitleDropdownOpen ? styles.breadcrumbSelectedTabTriggerOpen : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTitleDropdownOpen((prev) => !prev);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={isTitleDropdownOpen}
                  title={`Current view: ${currentTitle}. Click to switch between ${titleOptions?.map((o) => o.label).join(" and ")}`}
                >
                  <span className={styles.breadcrumbSelectedTabTitle}>
                    {currentTitle}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`${styles.breadcrumbChevronDown} ${isTitleDropdownOpen ? styles.breadcrumbChevronDownOpen : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <AnimatePresence>
                {isTitleDropdownOpen && (
                  <motion.div
                    className={styles.programmeDropdownMenu}
                    role="listbox"
                    data-lenis-prevent="true"
                    onWheel={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className={styles.dropdownHeader}>
                      <span className={styles.dropdownHeaderLabel}>Select Category</span>
                    </div>
                    <div className={styles.dropdownList}>
                      {titleOptions?.map((opt) => {
                        const isSelected = activeTitleId === opt.id || currentTitle.toLowerCase().includes(opt.label.toLowerCase());
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`${styles.programmeDropdownItem} ${isSelected ? styles.programmeDropdownItemActive : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onSelectTitleOption) onSelectTitleOption(opt.id);
                              setIsTitleDropdownOpen(false);
                            }}
                          >
                            <div className={styles.programmeDropdownItemContent}>
                              <span className={styles.programmeDropdownItemTitle}>{opt.label}</span>
                              {opt.description && (
                                <span className={styles.programmeDropdownItemDesc}>{opt.description}</span>
                              )}
                            </div>
                            {isSelected && (
                              <Check size={14} className={styles.programmeDropdownCheck} aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              type="button"
              className={styles.currentTitleBtn}
              onClick={() => {
                if (onScrollToTop) onScrollToTop();
                else window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              title={`Scroll to top of ${currentTitle}`}
            >
              <span>{currentTitle}</span>
            </button>
          )}

          {activeFilterLabel && (
            <span className={styles.activeFilterContext}>
              <ChevronRight size={13} className={styles.breadcrumbChevron} aria-hidden="true" />
              <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>
              <span className={styles.activeFilterContextText}>{activeFilterLabel}</span>
            </span>
          )}
        </nav>
      </div>
    </div>
  );
}
