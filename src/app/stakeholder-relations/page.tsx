"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown, FileText, Globe, Mail, MapPin } from "lucide-react";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import { STAKEHOLDER_RELATIONS_HERO, STAKEHOLDER_RELATIONS_SECTIONS, stakeholderDocPath, type ContactLink, type YearGroup } from "@/data/stakeholderRelationsData";
import styles from "./StakeholderRelations.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

const LINK_ICON = { phone: CallIcon, email: Mail, web: Globe, directions: MapPin } as const;

function LinkRow({ links }: { links?: ContactLink[] }) {
  if (!links?.length) return null;
  return (
    <div className={styles.linkRow}>
      {links.map((l) => {
        const Icon = LINK_ICON[l.kind];
        const external = l.kind === "web" || l.kind === "directions";
        return (
          <a
            key={l.kind + l.label}
            href={l.href}
            className={styles.contactLink}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{l.label}</span>
          </a>
        );
      })}
    </div>
  );
}

const KEEP_CAPS = new Set(["ESG", "NCD", "SEBI", "IEPF", "MOA", "AOA", "AGM", "FY", "SCORES"]);
const KEEP_TITLE = new Set([
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
  "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep", "Sept", "Oct", "Nov", "Dec",
]);

/** Sentence case: only the first letter capital; acronyms, months and quarter codes keep their case. */
function sentenceCase(text: string): string {
  let first = true;
  return text.replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ’']*/g, (word) => {
    const upper = word.toUpperCase();
    let out: string;
    if (KEEP_CAPS.has(upper)) out = upper;
    else if (KEEP_TITLE.has(word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
      out = word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    else if (/^Q[1-4]$/i.test(word)) out = upper;
    else out = word.toLowerCase();
    if (first) {
      first = false;
      return out.charAt(0).toUpperCase() + out.slice(1);
    }
    return out;
  });
}

function YearAccordion({ items, sectionId }: { items: YearGroup[]; sectionId: string }) {
  // One card open at a time; opening another closes the current one
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className={styles.accordion}>
      {items.map((y, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={y.label} className={`${styles.accordionItem} ${isOpen ? styles.accordionItemOpen : ""}`}>
            <button
              type="button"
              className={styles.accordionSummary}
              aria-expanded={isOpen}
              aria-controls={`acc-panel-${i}`}
              onClick={() => setOpenIndex(isOpen ? null : i)}
            >
              <span>{sentenceCase(y.label)}</span>
              <ChevronDown size={18} className={styles.accordionChevron} aria-hidden="true" />
            </button>
            <div id={`acc-panel-${i}`} className={styles.accordionPanel} role="region" aria-hidden={!isOpen}>
              <div className={styles.accordionPanelInner}>
                <div className={styles.accordionBody}>
                  {y.groups.map((g, gi) => (
                    <div key={gi} className={styles.docGroup}>
                      {g.title && <h4 className={styles.docGroupTitle}>{sentenceCase(g.title)}</h4>}
                      <ul className={styles.docList}>
                        {g.docs.map((d, di) => (
                          <li key={di}>
                            <Link
                              href={stakeholderDocPath(sectionId, d.href, y.label, d.name)}
                              className={styles.docLink}
                              tabIndex={isOpen ? 0 : -1}
                            >
                              <FileText size={16} aria-hidden="true" />
                              <span>{d.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function StakeholderRelationsPage() {
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const [activeSection, setActiveSection] = useState<string>(STAKEHOLDER_RELATIONS_SECTIONS[0].id);
  const railRef = useRef<HTMLElement | null>(null);

  // Open the section named in the URL hash (e.g. #annual-reports)
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (id && STAKEHOLDER_RELATIONS_SECTIONS.some((s) => s.id === id)) setActiveSection(id);
  }, []);

  // Keep the active link visible inside the rail (mobile chip row scrolls sideways)
  useEffect(() => {
    const rail = railRef.current;
    const link = rail?.querySelector<HTMLElement>(`.${styles.tocLinkActive}`);
    if (!rail || !link) return;
    if (rail.scrollWidth > rail.clientWidth) {
      // Bring the active chip to the start of the bar (offsetLeft is relative to its <li>, so measure instead)
      const left = rail.scrollLeft + link.getBoundingClientRect().left - rail.getBoundingClientRect().left;
      rail.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    } else {
      const r = rail.getBoundingClientRect();
      const l = link.getBoundingClientRect();
      if (l.top < r.top) rail.scrollTop -= r.top - l.top + 10;
      else if (l.bottom > r.bottom) rail.scrollTop += l.bottom - r.bottom + 10;
    }
  }, [activeSection]);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const [stuck, setStuck] = useState(false);

  // Mobile: the frosted fill only appears once the bar has actually docked under the nav / at the top
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const bar = sidebarRef.current;
      if (!bar || window.innerWidth > 960) return setStuck(false);
      const dock = root.dataset.navVisible === "false" ? 0 : parseInt(getComputedStyle(root).getPropertyValue("--nav-height")) || 72;
      setStuck(bar.getBoundingClientRect().top <= dock + 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const mo = new MutationObserver(update);
    mo.observe(root, { attributes: true, attributeFilter: ["data-nav-visible"] });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      mo.disconnect();
    };
  }, []);
  const articleRef = useRef<HTMLElement | null>(null);
  const [pinExtra, setPinExtra] = useState(0);

  const navHeight = () =>
    parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 72;

  // Web: the section pins under the nav once the hero has scrolled away. While pinned, page scroll
  // moves the right-hand content; when it reaches its end the section releases and scrolls up.
  useEffect(() => {
    const article = articleRef.current;
    const wrap = wrapRef.current;
    if (!article || !wrap) return;
    const mq = window.matchMedia("(min-width: 961px)");

    const measure = () => {
      if (!mq.matches) {
        article.scrollTop = 0;
        setPinExtra(0);
        return;
      }
      setPinExtra(Math.max(0, article.scrollHeight - article.clientHeight));
    };
    const sync = () => {
      if (!mq.matches) return;
      const extra = Math.max(0, article.scrollHeight - article.clientHeight);
      const travelled = navHeight() - wrap.getBoundingClientRect().top;
      article.scrollTop = Math.min(Math.max(travelled, 0), extra);
    };

    article.scrollTop = 0;
    measure();
    sync();
    const ro = new ResizeObserver(() => {
      measure();
      sync();
    });
    ro.observe(article);
    Array.from(article.children).forEach((c) => ro.observe(c));
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, [activeSection]);

  // Where the page must be scrolled so the content starts directly under the pinned bar / nav
  const alignTop = () => {
    const wrap = wrapRef.current;
    // The bar pins under the nav while it is visible, and at the very top while the nav is hidden
    const dockTop = document.documentElement.dataset.navVisible === "false" ? 0 : navHeight();
    if (!wrap) return 0;
    // On mobile the bar sits inside the grid's top padding; dock it exactly at the nav / screen top
    const grid = wrap.firstElementChild as HTMLElement | null;
    const barInset = window.innerWidth <= 960 && grid ? parseFloat(getComputedStyle(grid).paddingTop) || 0 : 0;
    return wrap.getBoundingClientRect().top + window.pageYOffset + barInset - dockTop;
  };
  const alignPending = useRef(false);
  const gateReset = useRef<(() => void) | null>(null);
  const navLockTimer = useRef<number | undefined>(undefined);

  // Mobile "hard scroll" gate: once the tab bar is pinned and the content is at its start, a gentle
  // upward scroll only reveals the nav. The hero comes back only after a hard scroll / fast flick.
  // Switched off: holding the page with a scrollTo on every scroll event fights the browser's own momentum
  // scrolling and makes the way back up to the hero feel jerky. Scrolling up is now free and smooth.
  const HARD_SCROLL_GATE = false;
  useEffect(() => {
    if (!HARD_SCROLL_GATE) return;
    const mq = window.matchMedia("(max-width: 960px)");
    const root = document.documentElement;
    let armed = false;
    let released = false;
    let lastY = window.pageYOffset;
    let navAsked = false;
    let touchStartY = 0;
    let touchStartT = 0;
    let wheelPressure = 0;
    let wheelTimer: number | undefined;

    const gateTop = () => alignTop();
    const atGate = () => mq.matches && armed && !released && window.pageYOffset <= gateTop() + 2;
    const askNav = () => {
      if (navAsked || root.dataset.navLock === "true" || root.dataset.navVisible === "true") return;
      navAsked = true;
      window.dispatchEvent(new Event("nh:show-nav"));
    };
    const release = () => {
      released = true;
      navAsked = false;
    };
    // After a tab switch the bar must stay pinned: re-arm the gate at the current position
    gateReset.current = () => {
      released = false;
      armed = window.pageYOffset >= gateTop() - 2;
      lastY = window.pageYOffset;
    };

    const onScroll = () => {
      if (!mq.matches) return;
      const y = window.pageYOffset;
      const t = gateTop();
      if (y > t + 40) {
        armed = true;
        released = false;
      }
      // Hold the page at the content start until the gate is released
      if (armed && !released && y < t && y < lastY) {
        window.scrollTo({ top: t, behavior: "instant" as ScrollBehavior });
        askNav();
      }
      lastY = Math.max(y, 0);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchStartT = performance.now();
      navAsked = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!atGate()) return;
      const dy = e.touches[0].clientY - touchStartY; // finger moving down = scrolling up
      if (dy <= 0) return;
      const dt = Math.max(performance.now() - touchStartT, 1);
      if (dy > 12) askNav();
      if (dy > 160 || (dy > 60 && dy / dt > 1.2)) release();
    };

    const onWheel = (e: WheelEvent) => {
      if (!atGate() || e.deltaY >= 0) return;
      wheelPressure += -e.deltaY;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => (wheelPressure = 0), 300);
      askNav();
      if (wheelPressure > 220) {
        release();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.clearTimeout(wheelTimer);
    };
  }, []);

  // Show one section at a time; restart the content at the top
  const goTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (id === activeSection) return;
    // Strict rule: a tab switch never opens the nav. Lock its state for the whole swap + settle time.
    const root = document.documentElement;
    root.dataset.navLock = "true";
    window.clearTimeout(navLockTimer.current);
    navLockTimer.current = window.setTimeout(() => {
      delete root.dataset.navLock;
    }, 900);
    window.history.replaceState(null, "", `#${id}`);
    // Only realign when the section is already pinned/scrolled past
    alignPending.current = window.pageYOffset > alignTop() + 1;
    setActiveSection(id);
  };

  // Realign in the same frame the new content is swapped in — no animated scroll, so no jerk and
  // the pinned bar never changes position.
  useLayoutEffect(() => {
    if (!alignPending.current) return;
    alignPending.current = false;
    window.scrollTo({ top: alignTop(), behavior: "instant" as ScrollBehavior });
  }, [activeSection]);

  // Any tab switch re-arms the hard-scroll gate so the pinned bar can't be scrolled away by the swap
  useLayoutEffect(() => {
    gateReset.current?.();
  }, [activeSection]);

  return (
    <motion.div className={styles.page} data-nav-theme="light" style={pageMotionStyle}>
      <ListingHeroSection
        id="stakeholder-relations"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: STAKEHOLDER_RELATIONS_HERO.title }]}
        title={STAKEHOLDER_RELATIONS_HERO.title}
        subtext={STAKEHOLDER_RELATIONS_HERO.subtext}
        backgroundImage={STAKEHOLDER_RELATIONS_HERO.image}
        mobileBackgroundImage={STAKEHOLDER_RELATIONS_HERO.mobileImage}
        imageAlt="Two healthcare administrators reviewing a printed report"
        rightFocal
        fullFoldBelowId="stakeholder-relations-content"
      />

      <div
        id="stakeholder-relations-content"
        className={styles.pinWrap}
        ref={wrapRef}
        style={{ ["--pin-extra" as string]: `${pinExtra}px` }}
      >
      <div className={styles.twoColumnGrid}>
        <aside ref={sidebarRef} className={`${styles.stickySidebar} ${stuck ? styles.stickySidebarStuck : ""}`}>
          <div className={styles.tocSectionSelector}>
            <div className={styles.tocEyebrow}>
              <span>On This Page</span>
            </div>
            <nav className={styles.tocNavRail} aria-label="Table of contents" ref={railRef} data-lenis-prevent>
              <ul className={styles.tocList}>
                {STAKEHOLDER_RELATIONS_SECTIONS.map((s) => (
                  <li key={s.id} className={styles.tocListItem}>
                    <a
                      href={`#${s.id}`}
                      className={`${styles.tocLink} ${activeSection === s.id ? styles.tocLinkActive : ""}`}
                      onClick={goTo(s.id)}
                    >
                      <span className={styles.tocIndicatorMarker} aria-hidden="true" />
                      <span className={styles.tocLinkLabel}>{s.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        <article className={styles.articleContent} ref={articleRef}>
          {STAKEHOLDER_RELATIONS_SECTIONS.filter((s) => s.id === activeSection).map((s) => (
            <section key={s.id} id={s.id} className={styles.sectionBlock} aria-live="polite">
              <h2 className={styles.mainSectionTitle}>{s.heading}</h2>
              {s.paragraphs?.map((p, i) => (
                <p key={i} className={styles.bodyText}>{p}</p>
              ))}
              {s.blocks?.map((b, i) => {
                if (b.type === "years") return <YearAccordion key={`${s.id}-${i}`} items={b.items} sectionId={s.id} />;
                if (b.type === "committees")
                  return (
                    <div key={i} className={styles.committeeGrid}>
                      {b.items.map((c) => (
                        <div key={c.title} className={styles.infoCard}>
                          <h3 className={styles.cardTitle}>{sentenceCase(c.title)}</h3>
                          <ul className={styles.memberList}>
                            {c.members.map((m) => (
                              <li key={m.name} className={styles.memberItem}>
                                <span className={styles.personName}>{m.name}</span>
                                <span className={styles.personRole}>{m.role}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  );
                if (b.type === "nodal")
                  return (
                    <div key={i} className={styles.callout}>
                      <h3 className={styles.cardTitle}>{b.title}</h3>
                      <p className={styles.cardText}>{b.subtitle}</p>
                      <span className={styles.personName}>{b.name}</span>
                      <span className={styles.personRole}>{b.role}</span>
                      <LinkRow links={[{ kind: "email", label: b.email, href: `mailto:${b.email}` }]} />
                    </div>
                  );
                if (b.type === "heading") return <h3 key={i} className={styles.blockHeading}>{b.text}</h3>;
                if (b.type === "cardRow")
                  return (
                    <div key={i} className={styles.cardRow}>
                      {b.cards.map((c) => (
                        <div key={c.title} className={styles.infoCard}>
                          <h3 className={styles.cardTitle}>{c.title}</h3>
                          <p className={styles.cardText}>{c.text}</p>
                          <LinkRow links={c.links} />
                        </div>
                      ))}
                    </div>
                  );
                return (
                  <div key={i} className={b.type === "callout" ? styles.callout : styles.infoCard}>
                    <h3 className={styles.cardTitle}>{b.title}</h3>
                    {b.type === "card" && b.subtitle && <p className={styles.cardText}>{b.subtitle}</p>}
                    {b.text && <p className={styles.cardText}>{b.text}</p>}
                    <LinkRow links={b.links} />
                  </div>
                );
              })}
              {s.points && (
                <ul className={styles.pointList}>
                  {s.points.map((pt) => (
                    <li key={pt} className={styles.pointItem}>{pt}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </div>
      </div>

      <BlogCtaBanner
        bg="white"
        title="Looking for Expert Medical Care?"
        subtitle="Your health matters. That’s why we make finding and booking the right doctor easy."
        primaryBtn={{ href: "/book-an-appointment", text: "Find a Specialist" }}
        secondaryBtn={{ href: "tel:18003090309", text: "Call 1800 309 0309" }}
      />
    </motion.div>
  );
}
