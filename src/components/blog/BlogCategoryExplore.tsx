"use client";

import controls from "@/components/ui/ListingControls.module.css";
import LibrarySubFilterTabs from "@/components/ui/LibrarySubFilterTabs";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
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
  const matchingArticles = useMemo(() => {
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

    return list;
  }, [articles, selectedCategory, searchQuery]);

  const filteredArticles = useMemo(() => {
    let list = [...matchingArticles];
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
  }, [matchingArticles, selectedLetter, sortBy]);

  const displayedArticles = useMemo(() => {
    if (showAll) return filteredArticles;
    return filteredArticles.slice(0, 6);
  }, [filteredArticles, showAll]);

  const availableLetters = useMemo(() => new Set(matchingArticles.map(item => item.title.charAt(0).toUpperCase())), [matchingArticles]);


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
        mobileFilterLabel="Categories"
        availableLetters={availableLetters}
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        headingText={dynamicHeadingText}
        resultCount={filteredArticles.length}
        hasAdditionalFilters={sortBy !== "latest"}
        headingRightSlot={
          <LibrarySubFilterTabs tabs={sortTabs}
            activeTab={sortBy} onTabChange={setSortBy} allowDeselect={false} ariaLabel="Sort blog articles" />
        }
        onResetAll={handleResetFilters}
      >
        {/* 3-Column Card Grid (Matching Our Standard Card Structure) */}
        {filteredArticles.length > 0 ? (
          <>
            <div className={styles.cardsGrid}>
              {displayedArticles.map((article, idx) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.4) }}
                >
                  <LibraryPhotoCard
                    title={article.title}
                    category={article.category}
                    image={article.cardImage ?? warmClinicalImage(article.image || "/images/articles/blog_heart_health.png", "card")}
                    description={buildCardHoverReading([article.overview, article.summary, article.sections?.[0]?.body])}
                    badge={article.publishedDate}
                    metadata={<CardAuthor name={article.author} avatar={article.authorAvatar} />}
                    primary={{ href: `/blog/${article.slug}`, label: "Read more" }}
                  />
                </motion.div>
              ))}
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
                    className={controls.secondary}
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
              onClick={handleResetFilters}
              className={controls.secondary}
            >
              Reset all filters
            </button>
          </div>
        )}
      </LibraryDiscoveryDock>

      {isFilterSheetOpen && (
        <LibraryFilterSheet
          title="Filter by category" allLabel="All categories" options={blogOrganOptions}
          selected={selectedCategory === "all" ? null : selectedCategory} onSelect={value => setSelectedCategory(value ?? "all")}
          onDismiss={() => setIsFilterSheetOpen(false)}
        />
      )}
    </section>
  );
}
