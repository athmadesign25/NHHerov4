"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, RotateCcw } from "lucide-react";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import { CardTitleText, buildCardHoverReading } from "@/components/ui/CardTitleText";
import LibraryDiscoveryDock from "@/features/clinical-library/components/ui/LibraryDiscoveryDock";
import { LIBRARY_WHITE_PAGE_VARS } from "@/features/clinical-library/lib/useHeroShrink";
import { ArticleItem } from "@/data/articlesDirectoryData";
import styles from "./BlogCategoryExplore.module.css";

interface CategoryPill {
  id: string;
  name: string;
  icon: string;
  slugMatch: string[];
}

export const BLOG_CATEGORY_PILLS: CategoryPill[] = [
  { id: "all", name: "All", icon: "/Specialities icons/General Surgery.svg", slugMatch: [] },
  { id: "cardiology", name: "Cardiology", icon: "/Specialities icons/Cardiology.svg", slugMatch: ["cardiology"] },
  { id: "gastrology", name: "Gastrology", icon: "/Specialities icons/Gastro.svg", slugMatch: ["gastroenterology", "gastrology"] },
  { id: "nephrology", name: "Nephrology", icon: "/Specialities icons/Nephrology.svg", slugMatch: ["nephrology", "renal"] },
  { id: "neurology", name: "Neurology", icon: "/Specialities icons/Neurology.svg", slugMatch: ["neurology", "neuro"] },
  { id: "oncology", name: "Oncology", icon: "/Specialities icons/Cancercare.svg", slugMatch: ["oncology", "cancer"] },
  { id: "orthopaedics", name: "Orthopaedics", icon: "/Specialities icons/Orthopaedics.svg", slugMatch: ["orthopaedics", "orthopedics", "rheumatology"] },
  { id: "pediatric", name: "Pediatric", icon: "/Specialities icons/Paedratic.svg", slugMatch: ["paediatrics", "pediatric"] },
  { id: "urology", name: "Urology", icon: "/Specialities icons/Urology.svg", slugMatch: ["urology"] },
  { id: "diabetes", name: "Diabetes", icon: "/Specialities icons/Diabetology.svg", slugMatch: ["endocrinology", "diabetes"] },
];

const CATEGORIES: CategoryPill[] = BLOG_CATEGORY_PILLS;

interface BlogCategoryExploreProps {
  articles: ArticleItem[];
  selectedCategory?: string;
  onSelectCategory?: (cat: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  selectedLetter?: string | null;
  onSelectLetter?: (letter: string | null) => void;
}

export default function BlogCategoryExplore({
  articles,
  selectedCategory: controlledCategory,
  onSelectCategory,
  searchQuery: controlledSearchQuery,
  onSearchChange,
  selectedLetter: controlledLetter,
  onSelectLetter,
}: BlogCategoryExploreProps) {
  const [internalCategory, setInternalCategory] = useState<string>("all");
  const [internalSearchQuery, setInternalSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"latest" | "visited" | "relevant">("latest");
  const [internalLetter, setInternalLetter] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [showAll, setShowAll] = useState<boolean>(false);

  useEffect(() => {
    setShowAll(false);
  }, [controlledCategory, internalCategory, controlledSearchQuery, internalSearchQuery, controlledLetter, internalLetter, sortBy]);

  const selectedCategory = controlledCategory !== undefined ? controlledCategory : internalCategory;
  const setSelectedCategory = onSelectCategory ?? setInternalCategory;
  const searchQuery = controlledSearchQuery !== undefined ? controlledSearchQuery : internalSearchQuery;
  const setSearchQuery = onSearchChange ?? setInternalSearchQuery;
  const selectedLetter = controlledLetter !== undefined ? controlledLetter : internalLetter;
  const setSelectedLetter = onSelectLetter ?? setInternalLetter;

  const blogOrganOptions = useMemo(
    () =>
      CATEGORIES.filter((c) => c.id !== "all").map((c) => ({
        label: c.name,
        shortLabel: c.name,
        value: c.id,
        image: c.icon,
      })),
    []
  );

  // Filtered articles
  const filteredArticles = useMemo(() => {
    let list = [...articles];

    // Filter by Category
    if (selectedCategory !== "all") {
      const catConfig = CATEGORIES.find((c) => c.id === selectedCategory);
      if (catConfig && catConfig.slugMatch.length > 0) {
        list = list.filter((art) => {
          const artSlug = art.categorySlug.toLowerCase();
          const artCat = art.category.toLowerCase();
          return catConfig.slugMatch.some(
            (match) => artSlug.includes(match) || artCat.includes(match)
          );
        });
      }
    }

    // Filter by Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((art) => {
        return (
          art.title.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q) ||
          art.author.toLowerCase().includes(q) ||
          art.summary.toLowerCase().includes(q)
        );
      });
    }

    // Filter by Alphabetical Letter
    if (selectedLetter) {
      list = list.filter((art) => art.title.toUpperCase().startsWith(selectedLetter));
    }

    // Sort: Latest, Most Visited, Most Relevant
    if (sortBy === "visited") {
      list = list.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
    } else if (sortBy === "relevant") {
      list = list.sort((a, b) => b.keyTakeaways.length - a.keyTakeaways.length);
    }

    return list;
  }, [articles, selectedCategory, searchQuery, sortBy, selectedLetter]);

  const displayedArticles = useMemo(() => {
    if (showAll) return filteredArticles;
    return filteredArticles.slice(0, 6);
  }, [filteredArticles, showAll]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((art) => {
      const char = art.title[0]?.toUpperCase();
      if (char >= "A" && char <= "Z") {
        set.add(char);
      }
    });
    return set;
  }, [articles]);

  const sortTabs = [
    { id: "latest", label: "Latest" },
    { id: "visited", label: "Most Visited" },
    { id: "relevant", label: "Most Relevant" },
  ] as const;

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === "all") return null;
    return CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? null;
  }, [selectedCategory]);

  const dynamicHeadingText = useMemo(() => {
    const base = activeCategoryName ? `${activeCategoryName} Health Articles` : "All Health Articles";
    if (searchQuery.trim() && selectedLetter) {
      return `${base} Matching “${searchQuery.trim()}” (Starting with ‘${selectedLetter}’)`;
    }
    if (searchQuery.trim()) {
      return `${base} Matching “${searchQuery.trim()}”`;
    }
    if (selectedLetter) {
      return `${base} Starting with ‘${selectedLetter}’`;
    }
    return base;
  }, [activeCategoryName, searchQuery, selectedLetter]);

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSelectedLetter(null);
    setSortBy("latest");
  };

  // Generate Author badge text
  const getAuthorInitials = (author: string) => {
    if (author.toLowerCase().includes("narayana health")) return "NH";
    const parts = author.replace(/^Dr\.\s*/i, "").trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return author.slice(0, 2).toUpperCase();
  };

  return (
    <section
      className={styles.exploreSection}
      style={LIBRARY_WHITE_PAGE_VARS}
      data-nav-theme="light"
      id="explore-categories"
    >
      {/* Section Header (Centered with Dynamic TextSweepEffect) */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <TextSweepEffect
            words={["Explore By Category"]}
            sweepMs={1400}
            finalColor="#0f172a"
          />
        </h2>
        <p className={styles.sectionSubtitle}>
          Here are a few categories of blogs that you can explore
        </p>
      </div>

      {/* ─── F5 IN-FLOW DISCOVERY + FIXED STICKY DOCK (BREADCRUMB + MINI-CIRCLE PILLS ON SCROLL) ─── */}
      <LibraryDiscoveryDock
        id="articles-directory"
        currentTitle="Health Blog & Articles"
        parentLabel="Health Library"
        alwaysPinOnScroll={true}
        searchPlaceholder="Search by topic, disease, treatment or doctor name..."
        searchAriaLabel="Search articles"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        gradId="nhSearchPillGradArticles"
        organOptions={blogOrganOptions}
        selectedOrgan={selectedCategory === "all" ? null : selectedCategory}
        onToggleOrgan={(val) => {
          setSelectedCategory(val === selectedCategory ? "all" : val);
        }}
        onClearOrgan={() => setSelectedCategory("all")}
        onOpenMobileFilters={() => setIsFilterSheetOpen(true)}
        availableLetters={availableLetters}
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        headingText={dynamicHeadingText}
        resultCount={filteredArticles.length}
        headingRightSlot={
          <div className={styles.centeredSortRow} role="tablist" aria-label="Sort blog articles">
            {sortTabs.map((tab) => {
              const isActive = sortBy === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.sortChipBtn} ${isActive ? styles.sortChipBtnActive : ""}`}
                  onClick={() => setSortBy(tab.id)}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
            {(selectedCategory !== "all" || Boolean(searchQuery.trim()) || Boolean(selectedLetter) || sortBy !== "latest") && (
              <button
                type="button"
                className={styles.resetHeaderBtn}
                onClick={handleResetFilters}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        }
        onResetAll={handleResetFilters}
      >
        {/* 3-Column Card Grid (Matching Our Standard Card Structure) */}
        {filteredArticles.length > 0 ? (
          <>
            <div className={styles.cardsGrid}>
              {displayedArticles.map((article, idx) => {
                const initials = getAuthorInitials(article.author);

                return (
                  <motion.article
                    key={article.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.4) }}
                    className={styles.blogCard}
                  >
                    <div className={styles.cardLink}>
                      {/* Top Right Date Badge */}
                      <div className={styles.dateBadge}>
                        <span>{article.publishedDate}</span>
                      </div>

                      {/* Full Card Image Background */}
                      <Image
                        src={warmClinicalImage(article.image || "/images/articles/blog_heart_health.png", "card")}
                        alt={article.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={styles.cardBgImage}
                      />

                      {/* Atmospheric Gradient Scrim (Exact Figma "Image fade") */}
                      <div className={styles.cardGradient} />

                      {/* Bottom Card Content Layered On Gradient */}
                      <div className={styles.cardContent}>
                        <div className={styles.cardTextGroup}>
                          <div className={styles.cardEyebrow}>
                            {article.category}
                          </div>

                          <Link href={`/blog/${article.slug}`} className={styles.cardTitleLink}>
                            <h3 className={styles.cardTitle} title={article.title}>
                              <CardTitleText title={article.title} />
                            </h3>
                          </Link>

                          <div className={styles.cardSubReveal}>
                            <div className={styles.cardSubInner}>
                              <p className={styles.cardSub}>
                                {buildCardHoverReading([
                                  article.overview,
                                  article.summary,
                                  article.sections?.[0]?.body,
                                ])}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Card Bottom Slot: Resting (Author + Arrow) vs Hover Full CTA ("Read more") */}
                        <div className={styles.cardBottomSlot}>
                          <div className={styles.cardRestingBottom}>
                            <div className={styles.authorGroup}>
                              <div className={styles.authorBadge}>
                                {article.authorAvatar ? (
                                  <Image
                                    src={article.authorAvatar}
                                    alt={article.author}
                                    width={24}
                                    height={24}
                                    className={styles.authorImg}
                                  />
                                ) : (
                                  <span className={styles.authorInitials}>{initials}</span>
                                )}
                              </div>
                              <span className={styles.authorName}>{article.author}</span>
                            </div>
                          </div>

                          <div className={styles.cardActions}>
                            <Link href={`/blog/${article.slug}`} className={styles.cardDetailBtn}>
                              <span>Read more</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {!showAll && filteredArticles.length > 6 && (
              <motion.div
                className={styles.viewMoreWrapper}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4 }}
              >
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => setShowAll(true)}
                  >
                    View all
                  </button>
                </motion.div>
              </motion.div>
            )}
          </>
        ) : (
          <div className={styles.noResultsBox}>
            <p className={styles.noResultsTitle}>No matching articles found</p>
            <p className={styles.noResultsText}>
              Try adjusting your search query or selecting a different category from above.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className={styles.resetBtn}
            >
              Reset all filters
            </button>
          </div>
        )}
      </LibraryDiscoveryDock>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {isFilterSheetOpen && (
          <div className={styles.filterSheetOverlay} onClick={() => setIsFilterSheetOpen(false)}>
            <motion.div
              className={styles.filterSheetContent}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.filterSheetHeader}>
                <div className={styles.filterSheetHandle} />
                <div className={styles.filterSheetTitleRow}>
                  <h3 className={styles.filterSheetTitle}>Filter by Category</h3>
                  <button
                    className={styles.filterSheetCloseBtn}
                    onClick={() => setIsFilterSheetOpen(false)}
                    aria-label="Close filters"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className={styles.filterSheetBody}>
                <div className={styles.filterSheetGrid}>
                  {blogOrganOptions.map((opt) => {
                    const isActive = selectedCategory === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`${styles.filterSheetItem} ${isActive ? styles.filterSheetItemActive : ""}`}
                        onClick={() => {
                          setSelectedCategory(opt.value);
                          setIsFilterSheetOpen(false);
                        }}
                      >
                        <div className={styles.filterSheetImgWrap}>
                          <Image
                            src={opt.image}
                            alt={opt.label}
                            fill
                            sizes="40px"
                            className={styles.filterSheetImg}
                          />
                        </div>
                        <span className={styles.filterSheetLabel}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.filterSheetFooter}>
                <button
                  type="button"
                  className={styles.filterSheetResetBtn}
                  onClick={() => {
                    setSelectedCategory("all");
                    setIsFilterSheetOpen(false);
                  }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className={styles.filterSheetApplyBtn}
                  onClick={() => setIsFilterSheetOpen(false)}
                >
                  Apply Filter
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
