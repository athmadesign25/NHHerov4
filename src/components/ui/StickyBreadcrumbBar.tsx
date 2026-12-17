"use client";

import { followSectionLink, scrollToPageTop } from "@/lib/listingScroll";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ChevronRight, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BlogLanguageChanger from "@/components/blog/BlogLanguageChanger";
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
    label: "Clinical Journals",
    href: "/insights/journals",
    description: "Research and clinical perspectives",
  },
  {
    label: "Case Studies",
    href: "/insights/case-studies",
    description: "Clinical decisions and outcomes",
  },
  {
    label: "Patient Stories",
    href: "/insights/patient-stories",
    description: "Patient experiences of treatment and recovery",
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
  if (label.includes("clinic")) return "/hospitals-clinics";
  if (label.includes("specialit")) return "/specialities";
  if (label.includes("treatment") || label.includes("procedure")) return "/treatments";
  if (label.includes("about")) return "/about-us";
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
  showLanguageChanger?: boolean;
}

/**
 * Sticky top breadcrumb navigation strip combining:
 * - Uniform 184px desktop horizontal container & dark-theme support
 * - parentHref back-navigation & optional inline titleOptions switcher (e.g. Treatments vs Procedures)
 * - Default Health Library sibling switcher dropdown when siblingPages are provided
 */
export default function StickyBreadcrumbBar({
  currentTitle,
  parentLabel = "Health Library",
  parentHref,
  activeFilterLabel = null,
  siblingPages = HEALTH_LIBRARY_SIBLING_PAGES,
  onScrollToTop = scrollToPageTop,
  showCurrentTitleSwitcher = true,
  titleOptions,
  activeTitleId,
  onSelectTitleOption,
  showLanguageChanger = false,
}: StickyBreadcrumbBarProps) {
  const pathname = usePathname();
  const [isMiddleExpanded, setIsMiddleExpanded] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const hasParent = Boolean(parentLabel && parentLabel !== currentTitle);
  const hasTitleOptions = Boolean(titleOptions && titleOptions.length > 0);
  // The page switcher was removed everywhere: the bar always shows the plain title.
  const hasSiblingSwitcher = false;
  const resolvedParentUrl = resolveParentHref(parentLabel, parentHref);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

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

          {/* Collapsed mobile ellipsis trigger */}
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

          {/* Middle parent category link */}
          {hasParent && (
            <span
              className={`${styles.breadcrumbMiddleGroup} ${
                isMiddleExpanded ? styles.breadcrumbMiddleGroupExpanded : ""
              }`}
            >
              <Link
                className={styles.breadcrumbParentBtn}
                href={resolvedParentUrl}
              >
                <span>{parentLabel}</span>
              </Link>

              <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
              <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>
            </span>
          )}

          {/* Current Page Title: Sub-mode switcher (Treatments/Procedures), Sibling Switcher, or Scroll-to-Top */}
          {hasTitleOptions ? (
            <div className={styles.programmeDropdownWrapper} ref={dropdownRef}>
              <div className={styles.breadcrumbCombinedDropdown}>
                <button
                  type="button"
                  className={`${styles.breadcrumbSelectedTabTrigger} ${isDropdownOpen ? styles.breadcrumbSelectedTabTriggerOpen : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDropdownOpen((prev) => !prev);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={isDropdownOpen}
                  title={`Current view: ${currentTitle}. Click to switch between ${titleOptions?.map((o) => o.label).join(" and ")}`}
                >
                  <span className={styles.breadcrumbSelectedTabTitle}>{currentTitle}</span>
                  <ChevronDown
                    size={14}
                    className={`${styles.breadcrumbChevronDown} ${isDropdownOpen ? styles.breadcrumbChevronDownOpen : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <AnimatePresence>
                {isDropdownOpen && (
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
                        const isSelected =
                          activeTitleId === opt.id ||
                          currentTitle.toLowerCase().includes(opt.label.toLowerCase());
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
                              setIsDropdownOpen(false);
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
          ) : hasSiblingSwitcher ? (
            <div className={styles.dropdownWrapper} ref={dropdownRef}>
              <div className={styles.combinedTriggerRow}>
                <button
                  type="button"
                  className={styles.currentTitleBtn}
                  onClick={onScrollToTop}
                  title={`Scroll to top of ${currentTitle}`}
                >
                  <span>{currentTitle}</span>
                </button>

                <button
                  type="button"
                  className={`${styles.dropdownToggleBtn} ${isDropdownOpen ? styles.dropdownToggleBtnOpen : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDropdownOpen((prev) => !prev);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={isDropdownOpen}
                  aria-label={`Switch page from ${currentTitle}`}
                  title="Navigate between Health Library & Speciality pages"
                >
                  <ChevronDown
                    size={14}
                    className={`${styles.chevronDown} ${isDropdownOpen ? styles.chevronDownOpen : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    className={styles.dropdownMenu}
                    role="menu"
                    aria-label="Navigate pages"
                    data-lenis-prevent="true"
                    onWheel={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className={styles.dropdownHeader}>
                      <span className={styles.dropdownHeaderLabel}>Quick Page Switcher</span>
                    </div>
                    <div className={styles.dropdownList}>
                      {siblingPages.map((page) => {
                        const isActive =
                          pathname === page.href ||
                          (page.href !== "/" && pathname?.startsWith(page.href));
                        return (
                          <Link
                            key={page.href}
                            href={page.href}
                            role="menuitem"
                            className={`${styles.dropdownItem} ${isActive ? styles.dropdownItemActive : ""}`}
                            onClick={event => { followSectionLink(event); setIsDropdownOpen(false); }}
                          >
                            <div className={styles.dropdownItemContent}>
                              <span className={styles.dropdownItemTitle}>{page.label}</span>
                              {page.description && (
                                <span className={styles.dropdownItemDesc}>{page.description}</span>
                              )}
                            </div>
                            {isActive && <Check size={15} className={styles.dropdownCheck} aria-hidden="true" />}
                          </Link>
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
              onClick={onScrollToTop}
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

        {showLanguageChanger && (
          <div className={styles.stickyLanguageSlot}>
            <BlogLanguageChanger theme="light" variant="sticky" />
          </div>
        )}
      </div>
    </div>
  );
}
