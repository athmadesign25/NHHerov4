"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { CardCredit } from "@/components/blog/MoreFromOurBlogCarousel";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import SpecialityPicker from "@/app/hospitals-clinics/SpecialityPicker";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { LIBRARY_WHITE_PAGE_VARS, useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import library from "@/app/treatments/TreatmentsLibrary.module.css";
import styles from "./Directory.module.css";

const pageSize = 6;
const listingParents = [{ label: "Home", href: "/" }, { label: "Insights", href: "/insights" }];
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
    title: "Clinical Journals", noun: "articles", singular: "Journal", id: "journal",
    introduction: "Review clinical evidence, patient selection and treatment outcomes across specialities.",
    placeholder: "Search journals or doctors",
    disclaimer: "Visuals shown are illustrative representations, not actual clinical images.",
  },
  "case-studies": {
    title: "Case Studies", noun: "cases", singular: "Case study", id: "case-study",
    introduction: "Follow clinical decisions from initial presentation and investigations through treatment and follow-up.",
    placeholder: "Search cases, conditions or procedures",
    disclaimer: "Visuals shown are illustrative representations, not actual clinical or patient images.",
  },
  "patient-stories": {
    title: "Patient Stories", noun: "stories", singular: "Patient story", id: "patient-story", hero: "specialities-consultation",
    alt: "A doctor listens to a patient during a consultation.",
    introduction: "From the first consultation to the milestones that matter at home, explore how patients and their families experienced treatment and recovery.",
    placeholder: "Search patient stories",
    disclaimer: "Visuals shown are illustrative representations, not actual patient images.",
  },
};

type DirectoryProps = {
  collection: keyof typeof directories;
  cards: (InsightCard & CardCredit)[];
  preview: boolean;
  children: ReactNode;
};

function StoryListing({ children }: Pick<DirectoryProps, "children">) {
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const { title, introduction, hero, alt } = directories["patient-stories"];
  return (
    <motion.div className={library.pageContainer} style={pageMotionStyle}>
      <ListingHeroSection
        id="patient-stories"
        breadcrumbs={listingParents} ancestorsOnly
        title={title}
        titleSweepMs={1200}
        subtext={introduction}
        rightFocal
        backgroundImage={`/images/heroes/${hero}.webp`}
        mobileBackgroundImage={`/images/heroes/${hero}-mobile.webp`}
        imageAlt={alt}
        fullFoldBelowId="patient-stories-directory"
      />
      {children}
    </motion.div>
  );
}

export default function InsightDirectory({ collection, cards, children }: DirectoryProps) {
  const { title, noun, singular, id, introduction, placeholder, disclaimer } = directories[collection];
  const stories = collection === "patient-stories";
  const path = `/insights/${collection}`;
  const directoryId = `${collection}-directory`;
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const specialities = stories ? [] : [...new Set(cards.map(card => card.speciality))].sort();
  const requestedSpecialities = params.getAll("speciality");
  const selected = specialities.filter(name => requestedSpecialities.includes(name));
  const letterParam = params.get("letter")?.toUpperCase();
  const selectedLetter = letterParam && /^[A-Z]$/.test(letterParam) ? letterParam : null;
  const keywords = query.trim().toLowerCase().split(/\s+/);
  const candidates = cards.filter(card => {
    const text = [card.title, card.shortTitle, card.summary, card.speciality, card.organ, ...Object.values(card.facets).flat()].join(" ").toLowerCase();
    return keywords.every(word => text.includes(word));
  });
  const counts = new Map<string, number>();
  for (const card of candidates) counts.set(card.speciality, (counts.get(card.speciality) ?? 0) + 1);
  const matches = candidates.filter(card => !selected.length || selected.includes(card.speciality));
  const letters = new Set(matches.map(item => item.shortTitle[0].toUpperCase()));
  const sorted = matches.filter(item => !selectedLetter || item.shortTitle[0].toUpperCase() === selectedLetter)
    .sort((first, second) => second.published.localeCompare(first.published));
  const subject = selected.length === 1 ? `${selected[0]} ${noun}` : selected.length || query.trim() ? `Matching ${noun}` : `All ${noun}`;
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

  function update(changes: Record<string, string | string[] | null>) {
    const url = new URL(window.location.href);
    url.searchParams.delete("page");
    url.searchParams.delete("organ");
    url.hash = "";
    for (const [name, value] of Object.entries(changes)) {
      url.searchParams.delete(name);
      if (Array.isArray(value)) value.forEach(item => url.searchParams.append(name, item));
      else if (value) url.searchParams.set(name, value);
    }
    showResults(url);
  }

  function reset() {
    showResults(path);
  }

  function pageUrl(number: number) {
    const search = new URLSearchParams(params.toString());
    search.delete("organ");
    if (number > 1) search.set("page", String(number));
    else search.delete("page");
    return `${path}${search.size ? `?${search}` : ""}#${directoryId}`;
  }

  const directory = (
    <>
      <LibraryDiscoveryDock
        id={directoryId} followsHero={stories} currentTitle={title} parentLabel="Insights" parentHref="/insights"
        searchPlaceholder={placeholder} searchAriaLabel={`Search ${title.toLowerCase()}`}
        searchQuery={query} onSearchChange={q => update({ q, letter: null })} gradId={`${id}-search-gradient`}
        showOrgans={false} hasAdditionalFilters={selected.length > 0}
        searchFilter={!stories && (
          <SpecialityPicker options={specialities} selected={selected} counts={counts}
            organs={[]} organ={null} organPatterns={{}} countHeading={collection === "journals" ? "Journals" : "Cases"}
            countResults={values => values.length
              ? values.reduce((sum, value) => sum + (counts.get(value) ?? 0), 0) : candidates.length}
            onApply={values => update({ speciality: values, letter: null })} />
        )}
        availableLetters={letters} selectedLetter={selectedLetter} onSelectLetter={letter => update({ letter })}
        headingText={heading} resultCount={sorted.length} onResetAll={reset}
        headingDescription={disclaimer}
      >
        <div id={`${id}-results`} className={styles.results}>
          <div className={styles.cards}>
            {visible.map(card => (
              <LibraryPhotoCard key={card.slug} title={card.shortTitle} category={card.speciality} image={card.image}
                description={card.summary} showMobileMetadata
                badge={<time dateTime={card.published}>{dateFormat.format(new Date(card.published))}</time>}
                metadata={"author" in card ? <CardAuthor name={card.author} avatar={card.authorAvatar} /> : <span>{card.detail}</span>}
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
      {stories && <ClinicalFloatingSideActions conditionTitle={title} />}
    </>
  );

  if (stories) return <StoryListing>{directory}</StoryListing>;
  return (
    <div style={LIBRARY_WHITE_PAGE_VARS} className={styles.clinical} data-nav-theme="light">
      <header className={styles.intro} id={collection}>
        <Breadcrumbs theme="light" placement="page-heading" items={listingParents} ancestorsOnly />
        <h1>{title}</h1>
        <p>{introduction}</p>
      </header>
      {directory}
    </div>
  );
}
