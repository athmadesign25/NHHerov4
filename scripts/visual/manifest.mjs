/**
 * What the visual check locks down.
 *
 * One entry per CALL SITE, not per component. The question this harness answers
 * is "does /diseases still look right", not "does <LibraryRowCard> render" —
 * a component can be correct while its consumer regresses on cascade order.
 *
 * `guards` names the merge-review cluster each entry protects, so a failing
 * check points at the decision that caused it.
 *
 * Add an entry whenever you start a cluster; never delete one to make a check
 * pass. States are captured per viewport, so cost is entries × states × viewports.
 */

/** The breakpoint pair that matters here: `.hideOnMobile` swaps whole
 *  components at 900px, so 1440 and 390 exercise different code paths. */
export const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844, mobile: true },
];

export const ENTRIES = [
  // ── File clones: the merge is mechanical, so these must not move at all ──
  { id: "library-diseases", guards: ["F1", "D3", "A9"], path: "/diseases",
    selector: "[class*=procedureCard]", states: ["rest", "hover"], settle: 7000 },
  { id: "library-hospitals", guards: ["F1", "D3"], path: "/hospitals",
    selector: "[class*=procedureCard]", states: ["rest", "hover"], settle: 7000 },
  { id: "library-symptoms", guards: ["F1", "D3"], path: "/symptoms",
    selector: "[class*=procedureCard]", states: ["rest", "hover"], settle: 7000 },
  // Both now render from components/library/LibraryShell.module.css; this is
  // the one element where they legitimately differ (per-page SVG gradient).
  { id: "library-search-diseases", guards: ["F1"], path: "/diseases",
    selector: "[class*=searchBox]", states: ["rest"], settle: 7000 },
  { id: "library-search-symptoms", guards: ["F1"], path: "/symptoms",
    selector: "[class*=searchBox]", states: ["rest"], settle: 7000 },
  { id: "library-hero", guards: ["F1", "S6"], path: "/diseases",
    selector: "[class*=heroInner]", states: ["rest"], settle: 6000 },
  { id: "library-bubbles", guards: ["F1", "A3"], path: "/diseases",
    selector: "[class*=bubblesRow]", states: ["rest"], settle: 6000 },

  // ── Detail template ──
  { id: "detail-hero", guards: ["F2", "S6"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=heroInner]", states: ["rest"], settle: 5000 },
  // The detail pages migrated off refDoctorCard onto NearbyClinicalCarousels
  // during the audit window; this guards the component that replaced it.
  { id: "detail-doctortile", guards: ["F2", "D1"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=NearbyClinicalCarousels_doctorCard]",
    states: ["rest", "hover", "focus"], settle: 6000 },
  { id: "detail-tocrail", guards: ["F2", "S2"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=tocNavRail]", states: ["rest"], settle: 5000 },
  { id: "detail-faq", guards: ["F2", "S5"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=faqAccordion],[class*=faqItem]", states: ["rest"], settle: 5000 },
  { id: "detail-statstrip", guards: ["F2", "S4"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=heroStatsRow],[class*=statBlock]", states: ["rest"], settle: 5000 },
  { id: "detail-sharebtn", guards: ["F2", "A2"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=shareBtn]", states: ["rest", "hover", "focus"], settle: 5000 },
  { id: "detail-ctaband", guards: ["S3"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=CtaBanner],[class*=ctaBanner]", states: ["rest"], settle: 5000 },
  { id: "detail-hospitalcard", guards: ["D5"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=hospitalCardWrap],[class*=HospitalCarousel_card]",
    states: ["rest", "hover"], settle: 5000 },

  // ── Homepage: the reveal- and hover-driven surface ──
  { id: "home-coe-card", guards: ["D4", "C1"], path: "/",
    selector: "[class*=CentreOfExcellence] [class*=specialityCard]",
    states: ["rest", "hover"], settle: 5000 },
  { id: "home-coe-header", guards: ["S1"], path: "/",
    selector: "#CentreOfExcellence_header", states: ["rest"], settle: 5000 },
  { id: "home-stories-card", guards: ["C1"], path: "/",
    selector: "[class*=PatientStories_card]", states: ["rest"], settle: 5500 },
  { id: "home-stories-arrow", guards: ["C1", "A2"], path: "/",
    selector: "[class*=PatientStories_arrowBtnRight]",
    states: ["rest", "hover", "focus"], settle: 5500 },
  { id: "home-stories-mute", guards: ["A2"], path: "/",
    selector: "[class*=PatientStories_muteBtn]", states: ["rest", "hover"], settle: 5500 },
  { id: "home-navbar", guards: ["A1"], path: "/",
    selector: "[data-site-nav]", states: ["rest"], settle: 4000 },
  { id: "home-footer", guards: ["A1", "S1"], path: "/",
    selector: "footer", states: ["rest"], settle: 5000 },

  // ── Tiles that share a stylesheet across two routes ──
  { id: "tile-specialities", guards: ["D4"], path: "/specialities",
    selector: "[class*=specialityCard]", states: ["rest", "hover"], settle: 6000 },
  { id: "tile-coe", guards: ["D4"], path: "/centre-of-excellence",
    selector: "[class*=specialityCard],[class*=coeCard]",
    states: ["rest", "hover"], settle: 6000 },

  // ── Editorial ──
  { id: "article-card", guards: ["D6"], path: "/articles",
    selector: "[class*=BlogArticleCard],[class*=cardTitleLink]",
    states: ["rest", "hover"], settle: 6000 },

  // ── Emergency: adopted shared patterns on 23 Nov, so it regresses first ──
  { id: "emergency-hospitalcard", guards: ["D5"], path: "/emergency",
    selector: "[class*=photoCard],[class*=hospitalCard]", states: ["rest"], settle: 6000 },
  { id: "emergency-faq", guards: ["S5"], path: "/emergency",
    selector: "[class*=faqItem],[class*=faqAccordion]", states: ["rest"], settle: 6000 },

  // ── Buttons in their highest-contrast settings ──
  // .trustBanner is orphan CSS: defined in 6 Library modules, rendered by none.
  // Replaced with the CTA band those pages actually render.
  { id: "btn-cta-band", guards: ["A1", "S3"], path: "/diseases",
    selector: "[class*=CtaBanner],[class*=ctaBanner]", states: ["rest", "hover"], settle: 7000 },
  { id: "btn-hero-primary", guards: ["A1"], path: "/diseases/coronary-artery-disease",
    selector: "[class*=heroActionsRow],[class*=heroPrimaryBtn]",
    states: ["rest", "hover", "focus"], settle: 5000 },
];

/** Entries whose selector may legitimately be absent on a given run
 *  (client-rendered surfaces that need interaction we do not script). */
export const SOFT = new Set(["detail-ctaband", "emergency-faq", "article-card"]);
