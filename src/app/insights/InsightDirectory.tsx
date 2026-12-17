"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/components/ui/OrganSystemChipsCarousel";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import library from "@/app/treatments/TreatmentsLibrary.module.css";
import styles from "./Directory.module.css";

const pageSize = 6;
const organChoices = [
  ...DEFAULT_ORGAN_FILTER_OPTIONS,
  { value: "breast", label: "Breast", shortLabel: "Breast", image: "/Specialities icons/Oncology.svg" },
];
const dateFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

interface InsightCard {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  image: string;
  speciality: string;
  organ: string;
  published: string;
  facets: { procedure: string[]; [key: string]: string[] };
}

const directories = {
  journals: {
    title: "Clinical Journals", noun: "journals", singular: "Journal", id: "journal", hero: "clinical-research-lab",
    alt: "A clinical researcher examines a specimen under a microscope.",
    introduction: "Explore clinical research, medical innovations and expert perspectives. Discover how evidence shapes the decisions patients, families and doctors make together.",
    placeholder: "Search journals or doctors", preview: "Sample articles and bylines pending clinical review",
  },
  "case-studies": {
    title: "Case Studies", noun: "case studies", singular: "Case study", id: "case-study", hero: "academics-teaching",
    alt: "Two doctors discuss a case using a model of the heart.",
    introduction: "Follow the decisions behind a patient’s care, from the first symptoms and investigations to treatment, recovery and follow-up.",
    placeholder: "Search cases, conditions or procedures", preview: "Illustrative cases, teams and dates pending clinical review",
  },
  "patient-stories": {
    title: "Patient Stories", noun: "patient stories", singular: "Patient story", id: "patient-story", hero: "specialities-consultation",
    alt: "A doctor listens to a patient during a consultation.",
    introduction: "From the first consultation to the milestones that matter at home, explore how patients and their families experienced treatment and recovery.",
    placeholder: "Search patient stories", preview: "Illustrative stories and footage. Consent and clinical review are pending.",
  },
};

type DirectoryProps = {
  collection: keyof typeof directories;
  cards: (InsightCard & ({ author: string; avatar?: string } | { procedure: string }))[];
  preview: boolean;
  children: ReactNode;
};

export default function InsightDirectory({ collection, cards, preview, children }: DirectoryProps) {
  const { title, noun, singular, id, hero, alt, introduction, placeholder, preview: previewText } = directories[collection];
  const stories = collection === "patient-stories";
  const path = `/insights/${collection}`;
  const directoryId = `${collection}-directory`;
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const params = useSearchParams();
  const [showOrgans, setShowOrgans] = useState(false);
  const query = params.get("q") ?? "";
  const organs = organChoices.filter(option => cards.some(card => card.organ === option.value));
  const activeOrgan = stories ? undefined : organs.find(option => option.value === params.get("organ"));
  const selectedOrgan = activeOrgan?.value ?? null;
  const letterParam = params.get("letter")?.toUpperCase();
  const selectedLetter = letterParam && /^[A-Z]$/.test(letterParam) ? letterParam : null;
  const keywords = query.trim().toLowerCase().split(/\s+/);
  const candidates = cards.filter(card => {
    const text = [card.title, card.shortTitle, card.summary, card.organ, ...Object.values(card.facets).flat()].join(" ").toLowerCase();
    return keywords.every(word => text.includes(word));
  });
  const matches = candidates.filter(card => !selectedOrgan || card.organ === selectedOrgan);
  const letters = new Set(matches.map(item => item.shortTitle[0].toUpperCase()));
  const sorted = matches.filter(item => !selectedLetter || item.shortTitle[0].toUpperCase() === selectedLetter)
    .sort((first, second) => second.published.localeCompare(first.published));
  const subject = activeOrgan ? `${activeOrgan.label} ${noun}` : query.trim() ? `Matching ${noun}` : `All ${noun}`;
  const heading = selectedLetter ? `${subject} starting with ${selectedLetter}` : subject;
  const pages = Math.ceil(sorted.length / pageSize);
  const requestedPage = Number(params.get("page"));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 && requestedPage <= pages ? requestedPage : 1;
  const visible = sorted.slice((page - 1) * pageSize, page * pageSize);

  function showResults(url: URL | string) {
    window.history.replaceState(null, "", url);
    const directory = document.getElementById(directoryId);
    if (!directory || directory.getBoundingClientRect().top >= 0) return;

    // The pinned toolbar unmounts when we return to the first results.
    const focused = document.activeElement;
    const search = directory.querySelector<HTMLInputElement>('input[type="search"]');
    directory.scrollIntoView({ behavior: "instant" });
    if (search && focused instanceof HTMLInputElement && focused !== search && directory.contains(focused)) {
      const { selectionStart, selectionEnd } = focused;
      search.focus({ preventScroll: true });
      requestAnimationFrame(() => search.setSelectionRange(selectionStart, selectionEnd));
    }
  }

  function update(changes: Record<string, string | null>) {
    const url = new URL(window.location.href);
    url.searchParams.delete("page");
    url.hash = "";
    for (const [name, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    showResults(url);
  }

  function reset() {
    showResults(path);
  }

  function pageUrl(number: number) {
    const search = new URLSearchParams(params.toString());
    if (number > 1) search.set("page", String(number));
    else search.delete("page");
    return `${path}${search.size ? `?${search}` : ""}#${directoryId}`;
  }

  return (
    <motion.div className={library.pageContainer} style={pageMotionStyle}>
      <ListingHeroSection
        id={collection}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Insights", href: "/insights" }, { label: title }]}
        title={title}
        titleSweepMs={1200}
        subtext={introduction}
        parameters={[
          { value: String(cards.length), label: collection === "journals" ? "Journals" : title },
          { value: String(new Set(cards.map(item => item.speciality)).size), label: "Specialities" },
          { value: String(new Set(cards.flatMap(item => item.facets.procedure)).size), label: "Procedures" },
        ]}
        rightFocal
        backgroundImage={`/images/heroes/${hero}.webp`}
        mobileBackgroundImage={`/images/heroes/${hero}-mobile.webp`}
        imageAlt={alt}
        fullFoldBelowId={directoryId}
      />
      <LibraryDiscoveryDock
        id={directoryId} followsHero currentTitle={title} parentLabel="Insights" parentHref="/insights"
        searchPlaceholder={placeholder} searchAriaLabel={`Search ${title.toLowerCase()}`}
        searchQuery={query} onSearchChange={q => update({ q, letter: null })} gradId={`${id}-search-gradient`}
        showOrgans={!stories}
        organOptions={organs} selectedOrgan={selectedOrgan} onClearOrgan={() => update({ organ: null, letter: null })}
        onToggleOrgan={organ => update({ organ: organ === selectedOrgan ? null : organ, letter: null })}
        onOpenMobileFilters={() => setShowOrgans(true)}
        availableLetters={letters} selectedLetter={selectedLetter} onSelectLetter={letter => update({ letter })}
        headingText={heading} resultCount={sorted.length} onResetAll={reset}
        headingDescription={preview ? `Editorial preview · ${previewText}` : undefined}
      >
        <div id={`${id}-results`} className={styles.results}>
          <div className={styles.cards}>
            {visible.map(card => (
              <LibraryPhotoCard key={card.slug} title={card.shortTitle} category={card.speciality} image={card.image}
                description={card.summary} showMobileMetadata
                badge={<time dateTime={card.published}>{dateFormat.format(new Date(card.published))}</time>}
                metadata={"author" in card ? <CardAuthor name={card.author} avatar={card.avatar} /> : <span>{card.procedure}</span>}
                primary={{ href: `${path}/${card.slug}`, label: stories ? "Read story" : `Read ${singular.toLowerCase()}` }} />
            ))}
            {!visible.length && (
              <div className={styles.empty} role="status">
                <h3>No matching {noun}</h3>
                <p>{stories ? "Try a different word or choose another letter." : "Try another search term or clear the selected filters."}</p>
              </div>
            )}
          </div>
          {pages > 1 && <nav className={styles.pagination} aria-label={`${singular} pages`}>
            {Array.from({ length: pages }, (_, index) => index + 1).map(number => (
              <Link className={styles.pageLink} key={number} href={pageUrl(number)} aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined}>{number}</Link>
            ))}
          </nav>}
          <section className={styles.about}>
            {children}
          </section>
        </div>
      </LibraryDiscoveryDock>
      <BlogCtaBanner bg="transparent" title="Discuss your options with a specialist"
        subtitle="Bring your questions and reports to an appointment with a Narayana Health doctor."
        primaryBtn={{ href: "/book-an-appointment", text: "Book an Appointment" }} secondaryBtn={{ href: "/doctors", text: "Find a Doctor" }} />
      <ClinicalFloatingSideActions conditionTitle={title} />
      {showOrgans && <LibraryFilterSheet title="Filter by organ system" allLabel="All organ systems"
        options={organs.map(option => ({ ...option, count: candidates.filter(card => card.organ === option.value).length }))}
        allCount={candidates.length} selected={selectedOrgan} onSelect={organ => update({ organ, letter: null })}
        onDismiss={() => setShowOrgans(false)} />}
    </motion.div>
  );
}
