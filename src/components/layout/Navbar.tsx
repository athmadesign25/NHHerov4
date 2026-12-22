"use client";

import { useState, useEffect, useLayoutEffect, useRef, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LoginModal from "@/features/auth/LoginModal";
import { useAuthState } from "@/features/auth/hooks/useAuthState";
import AccountMenu from "./AccountMenu";
import HeroTopAtmosphere from "@/components/ui/HeroTopAtmosphere";
import HeroLogoSpotlight, { hasHeroLogoSpotlight } from "./HeroLogoSpotlight";
import { chooseBookingMember, getBookingMemberSelection, getServerBookingMemberSelection, resetBookingMemberSelection, subscribeBookingMembers } from "@/features/booking/shared/memberSelection";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search, Menu, X } from "lucide-react";
import { duration } from "@/lib/motion";
import { isHomeRoute } from "@/lib/homeRoutes";
import styles from "./Navbar.module.css";
import { PhoneCall } from "@/components/animate-ui/icons/hugeicons/phone-call";
import CallIcon from "@/components/ui/icons/CallIcon";
import { TriangleAlert } from "@/components/animate-ui/icons/hugeicons/triangle-alert";

import MobileMegaMenu from "./navigation/MobileMegaMenu";
import DesktopMegaMenu from "./navigation/DesktopMegaMenu";
import { DESKTOP_NAV_ITEMS } from "./navigation/menu-data";

const MotionLink = motion.create(Link);

export default function Navbar() {
  const pathname = usePathname();
  const preservePageNavigation = isHomeRoute(pathname) || pathname.startsWith("/emergency") || pathname.endsWith("/emergency-medicine");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const lastMenuIndex = useRef(0);
  const [menuDirection, setMenuDirection] = useState(1);
  const dropdownCloseTimer = useRef<number | null>(null);
  const cancelDropdownClose = useCallback(() => {
    if (dropdownCloseTimer.current === null) return;
    window.clearTimeout(dropdownCloseTimer.current);
    dropdownCloseTimer.current = null;
  }, []);
  const closeDropdown = useCallback(() => {
    cancelDropdownClose();
    setActiveDropdown(null);
  }, [cancelDropdownClose]);
  const scheduleDropdownClose = () => {
    if (!activeDropdown || dropdownCloseTimer.current !== null) return;
    dropdownCloseTimer.current = window.setTimeout(closeDropdown, duration.base * 1000);
  };

  useEffect(() => cancelDropdownClose, [cancelDropdownClose, pathname]);

  const openDropdown = (key: string) => {
    cancelDropdownClose();
    if (activeDropdown === key) return;
    const index = DESKTOP_NAV_ITEMS.findIndex((item) => item.id === key);
    setMenuDirection(index >= lastMenuIndex.current ? 1 : -1);
    lastMenuIndex.current = index;
    setActiveDropdown(key);
  };
  const menuFocusRequested = useRef(false);
  useLayoutEffect(() => {
    if (!activeDropdown || !menuFocusRequested.current) return;
    menuFocusRequested.current = false;
    const panel = navRef.current?.querySelector<HTMLElement>('[data-desktop-menu-content="active"]');
    panel?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"], a, button')?.focus();
  }, [activeDropdown]);
  useLayoutEffect(() => {
    const findDoctorLabel = navRef.current?.querySelector<HTMLElement>('[data-menu-trigger="find-a-doctor"] [data-nav-label]');
    const syncBreadcrumbInset = () => {
      if (!preservePageNavigation && findDoctorLabel?.getClientRects().length) {
        document.documentElement.style.setProperty("--pinned-breadcrumb-inset", `${findDoctorLabel.getBoundingClientRect().left}px`);
      }
    };
    const measure = () => {
      syncBreadcrumbInset();
      const nav = navRef.current;
      const firstLink = nav?.querySelector<HTMLElement>("[data-desktop-links] > li > [data-menu-trigger]");
      if (!nav || !firstLink) return;
      const inset = firstLink.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(firstLink).paddingLeft);
      nav.style.setProperty("--desktop-menu-inset", `${inset}px`);
      if (window.matchMedia("(width < 1100px)").matches) closeDropdown();
      else setIsMobileMenuOpen(false);
    };
    measure();
    window.addEventListener("resize", measure);
    const observer = new ResizeObserver(syncBreadcrumbInset);
    if (findDoctorLabel) observer.observe(findDoctorLabel.closest("ul")!);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      document.documentElement.style.removeProperty("--pinned-breadcrumb-inset");
    };
  }, [closeDropdown, preservePageNavigation]);
  useEffect(() => {
    if (!activeDropdown) return;
    const dismiss = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      const trigger = navRef.current?.querySelector<HTMLElement>('[data-desktop-links] > li > [data-menu-trigger][aria-expanded="true"]');
      trigger?.focus();
      closeDropdown();
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [activeDropdown, closeDropdown]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), [setIsMobileMenuOpen]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Search theme state ("dark" | "white") for stakeholder simulation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // The in-navbar toggle is gone, but a mode saved from before still
      // applies — the search reads this attribute, not any navbar state.
      const saved = localStorage.getItem('nh_search_theme') as "dark" | "white" | null;
      if (saved === 'white' || saved === 'dark') {
        document.documentElement.setAttribute('data-search-theme', saved);
      }
    }
  }, []);


  const { isUserLoggedIn: isLoggedIn, setIsUserLoggedIn: setIsLoggedIn } = useAuthState();
  const bookingMembers = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const activeUserId = bookingMembers.selectedId ?? bookingMembers.members[0]?.id ?? "existing-self";
  const signOut = () => {
    setIsLoggedIn(false);
    resetBookingMemberSelection();
  };
  const [scrolled, setScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  // Keep the logo and links legible on white article headers before the first theme probe.
  const [isOverLightBackground, setIsOverLightBackground] = useState(() =>
    pathname.startsWith("/insights/") && !hasHeroLogoSpotlight(pathname)
  );
  const lastScrollY = useRef(0);

  useEffect(() => {
    let lastLight: boolean | null = null;
    const probeTheme = () => {
      const rect = navRef.current?.getBoundingClientRect();
      const probeY = Math.max(0, rect ? rect.top + rect.height / 2 : 0);
      const elements = document.elementsFromPoint(window.innerWidth / 2, probeY);
      let theme = "light";
      for (const element of elements) {
        if (element.closest("[data-site-nav]")) continue;
        const section = element.closest("[data-nav-theme]");
        if (section) {
          theme = getComputedStyle(section).getPropertyValue("--section-nav-theme").trim()
            || section.getAttribute("data-nav-theme") || "light";
          break;
        }
      }
      const light = theme !== "dark";
      if (preservePageNavigation || light !== lastLight) {
        lastLight = light;
        setIsOverLightBackground(light);
      }
    };
    const runScroll = () => {
      const currentScrollY = window.scrollY;
      probeTheme();

      if (currentScrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }


      // An open desktop menu keeps the header and its attached bars in place.
      if (navRef.current?.classList.contains(styles.menuOpen)) {
        lastScrollY.current = currentScrollY;
        return;
      }

      // Profile tab/hero links own their scroll destination. Keep the current
      // navbar state until they arrive, including when moving upwards.
      if (document.querySelector("[data-profile-section-picker][data-profile-navigating]")) {
        lastScrollY.current = currentScrollY;
        return;
      }

      // Always show navbar near the top
      if (currentScrollY < 120) {
        setIsVisible(true);
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-nav-visible", "true");
        }
        lastScrollY.current = currentScrollY;
        return;
      }

      // A page may briefly lock the nav state while it repositions scroll itself (e.g. tab switches
      // under a pinned bar) so the nav — and anything docked to it — does not slide.
      if (typeof document !== "undefined" && document.documentElement.dataset.navLock === "true") {
        lastScrollY.current = currentScrollY;
        return;
      }

      const delta = currentScrollY - lastScrollY.current;

      // Dead zone: ignore tiny scroll movements / Lenis momentum jitter (less than 12px)
      if (Math.abs(delta) < 12) {
        return;
      }

      if (delta > 0) {
        // Sustained downward scroll
        setIsVisible(false);
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-nav-visible", "false");
        }
      } else {
        // Sustained upward scroll
        setIsVisible(true);
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-nav-visible", "true");
        }
      }

      // Update baseline after a meaningful scroll distance
      lastScrollY.current = currentScrollY;
    };

    // Lets a page ask for the nav to be revealed without the page itself moving
    const showNav = () => {
      setIsVisible(true);
      document.documentElement.setAttribute("data-nav-visible", "true");
    };
    window.addEventListener("nh:show-nav", showNav);
    // Scroll events can fire several times per frame: do the (layout-reading) work once per frame.
    let scrollFrame = 0;
    const handleScroll = () => {
      if (preservePageNavigation) { runScroll(); return; }
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        runScroll();
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", probeTheme);
    const lenis = (window as unknown as { lenis?: { on?: (evt: string, fn: () => void) => void; off?: (evt: string, fn: () => void) => void } }).lenis;
    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", handleScroll);
    }
    runScroll();
    return () => {
      window.removeEventListener("nh:show-nav", showNav);
      window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", probeTheme);
      if (lenis && typeof lenis.off === "function") {
        lenis.off("scroll", handleScroll);
      }
    };
  }, [pathname]);

  // Sync navbar visibility to <html> so child elements (like pinned breadcrumb bars)
  // know whether to dock directly below the navbar using --nav-height on scroll-up
  // or at the top of the viewport (top: 0) on scroll-down.
  const isNavActuallyVisible = isVisible || activeDropdown !== null || isMobileMenuOpen;
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-nav-visible", isNavActuallyVisible ? "true" : "false");
    }
  }, [isNavActuallyVisible]);

  // The closed header follows the section beneath it on every screen size.
  const isMenuOpen = isMobileMenuOpen || activeDropdown !== null;
  const isNavbarActive = scrolled || isMenuOpen;
  const isNavbarLight = isOverLightBackground || isMenuOpen;
  const hasHeroSpotlight = hasHeroLogoSpotlight(pathname);
  const showPrimaryLogo = isNavbarLight || (!isNavbarActive && hasHeroSpotlight);
  useEffect(() => {
    document.documentElement.setAttribute("data-nav-theme-active", isNavbarLight ? "light" : "dark");
  }, [isNavbarLight]);

  const navigation = (
    <nav
      ref={navRef}
      data-site-nav
      data-align-to-page={!isHomeRoute(pathname) || undefined}
      data-nav-hidden={!isVisible && !activeDropdown ? "true" : "false"}
      role={isMobileMenuOpen ? "dialog" : undefined}
      aria-modal={isMobileMenuOpen || undefined}
      aria-labelledby={isMobileMenuOpen ? "mobile-menu-title" : undefined}
      className={`${styles.siteNav} ${activeDropdown ? styles.menuOpen : ""}`}
      data-mobile-menu-open={isMobileMenuOpen || undefined}
      data-scrolled={scrolled || undefined}
      data-nav-tone={isNavbarLight ? "light" : "dark"}
      data-nav-active={isNavbarActive || undefined}
      onMouseEnter={cancelDropdownClose}
      onMouseLeave={scheduleDropdownClose}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeDropdown(); }}
      onKeyDown={(event) => {
        const trigger = (event.target as HTMLElement).closest<HTMLElement>("[data-menu-trigger]");
        if (event.key !== "ArrowDown" || !trigger) return;
        event.preventDefault();
        const key = trigger.dataset.menuTrigger ?? null;
        if (activeDropdown === key) {
          navRef.current?.querySelector<HTMLElement>('[data-desktop-menu-content="active"] [role="tab"][aria-selected="true"], [data-desktop-menu-content="active"] a, [data-desktop-menu-content="active"] button')?.focus();
        } else {
          menuFocusRequested.current = true;
          if (key) openDropdown(key);
        }
      }}
      onClick={(event) => { if ((event.target as HTMLElement).closest("a")) closeDropdown(); }}
      style={{
        position: "fixed",
        // An announcement band, where one is present, publishes its measured
        // height as --band-height on <html> and the navbar drops below it.
        // Routes without a band never set it, so they stay at 0.
        top: "var(--band-height, 0px)",
        zIndex: isMobileMenuOpen ? 10000000 : 1000,
        width: "100%",
        transform: isNavActuallyVisible ? "translateY(0)" : "translateY(-100%)",
        // `top` transitions too, so when the announcement band scrolls away
        // the navbar rides up with it instead of snapping the instant the
        // band's height drops to 0.
        transition:
          "transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), top 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        "--nav-fg-color": isNavbarLight ? "var(--color-text)" : "var(--color-text-inverse)"
      } as React.CSSProperties}
    >
      <div className={styles.navAtmosphere} aria-hidden="true" />
      {hasHeroSpotlight && <HeroLogoSpotlight key={pathname} visible={!isNavbarActive && isVisible} />}
      <div className={styles.navBackdrop} aria-hidden="true" />
      {activeDropdown && (
        <button type="button" className={styles.navMenuOverlay} aria-label="Close navigation menu"
          tabIndex={-1} onMouseEnter={scheduleDropdownClose} onClick={closeDropdown} />
      )}
      <div className={`container ${styles.navContainer}`}>
        <div className={`${styles.desktopOnly} ${styles.desktopBrandNav}`}>
          <Link aria-label="Narayana Health Home" href="/" className={styles.desktopLogoLink} data-logo-tone={showPrimaryLogo ? "colour" : "white"}>
            <Image alt="Narayana Health" width={140} height={44} className={`${styles.desktopLogoImg} ${styles.desktopLogoColour}`} src="/NH-logo.svg" priority />
            <Image alt="" aria-hidden="true" width={140} height={44} className={`${styles.desktopLogoImg} ${styles.desktopLogoWhite}`} src="/NH-logo-white.svg" priority />
          </Link>
          <ul className={styles.desktopNav} data-desktop-links>
            {DESKTOP_NAV_ITEMS.map((item) => (
              <li key={item.id} className={styles.navItem} onMouseEnter={() => openDropdown(item.id)} onFocus={() => openDropdown(item.id)}>
                {item.id === "find-a-doctor" ? <Link href={item.href} className={styles.navLink} data-menu-trigger={item.id}
                  aria-expanded={activeDropdown === item.id} aria-controls="desktop-navigation-panel">
                  <span data-nav-label={item.label}>{item.label}</span><ChevronDown size={14} strokeWidth={activeDropdown === item.id ? 2.5 : 2} aria-hidden="true" />
                </Link> : <button type="button" className={styles.navLink} data-menu-trigger={item.id}
                  aria-expanded={activeDropdown === item.id} aria-controls="desktop-navigation-panel">
                  <span data-nav-label={item.label}>{item.label}</span><ChevronDown size={14} strokeWidth={activeDropdown === item.id ? 2.5 : 2} aria-hidden="true" />
                </button>}
              </li>
            ))}
          </ul>
        </div>
        <div className={`${styles.desktopOnly} ${styles.desktopActions}`} onMouseEnter={scheduleDropdownClose}>
          <motion.a href="tel:08067506836" className={styles.desktopCallUs} aria-label="Call 080 6750 6836" initial="initial" whileHover="animate" whileFocus="animate">
            <PhoneCall animateOnHover />
            <span>080 6750 6836</span>
          </motion.a>

          <MotionLink
            href="/emergency"
            initial="initial"
            whileHover="animate"
            whileFocus="animate"
            className={`${styles.emergencyBtn} ${styles.emergencyBtnSolid}`}
          >
            <span className={styles.emergencyIcon}>
              <TriangleAlert animateOnHover />
            </span>
            <span className={styles.emergencyLabelText}>24/7 Emergency</span>
          </MotionLink>

          {isLoggedIn ? (
            <AccountMenu memberId={activeUserId} onMemberChange={chooseBookingMember} members={bookingMembers.members} memberLocked={!!bookingMembers.confirmed} onLogout={signOut}
              tone={isNavbarLight ? "light" : "dark"} onOpen={closeDropdown} />
          ) : (
            <button type="button" className={`${styles.loginBtnResponsive} ${styles.desktopLogin}`}
              onClick={() => { closeDropdown(); setIsLoginModalOpen(true); }}>Login</button>
          )}
          <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Open navigation menu" style={{ color: "var(--nav-fg-color)", padding: "8px", display: "none", cursor: "pointer", background: "none", border: "none", transition: "color 0.4s ease" }} className="mobile-menu-btn">
            <Menu size={24} />
          </button>
        </div>

        {/* Mobile navbar: logo, contact shortcuts and menu toggle. */}
        <div className={styles.mobileNav}>
          <Link aria-label="Narayana Health Home" href="/" className={styles.mobileLogoLink}>
            <div className={styles.mobileLogoContainer} data-theme={showPrimaryLogo ? "light" : "dark"}>
              <Image alt="Narayana Health" src="/NH-logo.svg" width={84} height={40}
                sizes="116px" className={`${styles.mobileLogoImg} ${styles.mobileLogoDefault}`} priority />
              <Image alt="" aria-hidden="true" src="/NH-logo-white.svg" width={84} height={40}
                sizes="116px" className={`${styles.mobileLogoImg} ${styles.mobileLogoWhite}`} priority />
            </div>
          </Link>

          <div className={styles.mobileActionGroup}>
            {!isMobileMenuOpen && <>
              <motion.a href="tel:08067506836" className={`${styles.desktopCallUs} ${styles.mobileCallUs}`} aria-label="Call 080 6750 6836" initial="initial" whileHover="animate" whileFocus="animate">
                <CallIcon />
                <span className={styles.tabletPhoneNumber}>080 6750 6836</span>
              </motion.a>
              <Link href="/emergency" className={styles.mobileEmergency} aria-label="Emergency">
                <TriangleAlert size={16} /><span>Emergency</span>
              </Link>
            </>}
            {/* No search affordance in the mobile bar: the hero composer
                docks into the bottom action bar on scroll and carries search
                from there, so a second entry point up here was a duplicate. */}

            {/* Apple-Style Morphing 2-Line Animated Hamburger Button */}
            <button
              data-member-tip-anchor
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={styles.appleHamburgerBtn}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-menu"
            >
              <span className={`${styles.hamburgerLine} ${styles.lineTop} ${isMobileMenuOpen ? styles.lineTopOpen : ""}`} />
              <span className={`${styles.hamburgerLine} ${styles.lineBottom} ${isMobileMenuOpen ? styles.lineBottomOpen : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {activeDropdown && <DesktopMegaMenu activeMenu={activeDropdown} direction={menuDirection}
        onPointerEnter={cancelDropdownClose} onNavigate={closeDropdown} />}

      {/* Local mobile-menu exploration; the closed navbar stays unchanged. */}
      <AnimatePresence>
        {isMobileMenuOpen && <MobileMegaMenu loginOpen={isLoginModalOpen} isLoggedIn={isLoggedIn} memberId={activeUserId} members={bookingMembers.members} memberLocked={!!bookingMembers.confirmed} onMemberChange={chooseBookingMember} onLogout={signOut} onClose={closeMobileMenu} onLogin={() => setIsLoginModalOpen(true)} />}
      </AnimatePresence>

      {isSearchOpen && (
        <div style={{ position: "absolute", top: "100%", left: 0, width: "100%", height: "100vh", backgroundColor: "rgba(var(--black-rgb), 0.5)", display: "flex", justifyContent: "center", alignItems: "flex-start", paddingTop: "20px" }} onClick={() => setIsSearchOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--color-surface)", borderRadius: "16px", padding: "32px", boxShadow: "0 10px 40px rgba(var(--black-rgb), 0.1)", position: "relative", width: "100%", maxWidth: "1100px" }}>
            <button aria-label="Close search" onClick={() => setIsSearchOpen(false)} style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", border: "none", cursor: "pointer", padding: "8px", color: "var(--grey-500)" }}>
              <X size={24} strokeWidth={2.5} />
            </button>

            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "end" }}>
              <div style={{ position: "relative" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--grey-500)", marginBottom: "6px", letterSpacing: "0.05em", textTransform: "uppercase" }}>Search Doctors, Specialities or Hospitals</label>
                <div style={{ position: "relative" }}>
                  <Search size={18} strokeWidth={2} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#888" }} />
                  <input placeholder="Search for doctors, treatments and specialities, conditions or procedures" style={{ width: "100%", padding: "16px 16px 16px 44px", border: "1px solid #ddd", borderRadius: "9999px", background: "#f8f9fa", fontSize: "15px", outline: "none", transition: "border 0.15s" }} />
                </div>
              </div>
              <button style={{ backgroundColor: "var(--blue-brand)", color: "var(--color-text-inverse)", border: "none", borderRadius: "9999px", padding: "16px 32px", fontWeight: 700, fontSize: "15px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>
                <Search size={18} strokeWidth={2} />Search
              </button>
            </div>

            <div style={{ marginTop: "24px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--grey-500)", fontWeight: 600 }}>Popular:</span>
              <button style={{ background: "#e6f0fa", color: "var(--blue-brand)", border: "1px solid #cce0f5", borderRadius: "9999px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Cardiologist</button>
              <button style={{ background: "#e6f0fa", color: "var(--blue-brand)", border: "1px solid #cce0f5", borderRadius: "9999px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Orthopaedic Surgeon</button>
              <button style={{ background: "#e6f0fa", color: "var(--blue-brand)", border: "1px solid #cce0f5", borderRadius: "9999px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Neurologist</button>
              <button style={{ background: "#e6f0fa", color: "var(--blue-brand)", border: "1px solid #cce0f5", borderRadius: "9999px", padding: "6px 14px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Oncologist</button>
            </div>

            <div style={{ borderRadius: "12px", border: "1px solid #eee", background: "var(--color-surface)", padding: "24px", marginTop: "24px", width: "100%" }}>
              <h3 style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--grey-500)", marginBottom: "12px", letterSpacing: "0.05em", textTransform: "uppercase" }}>You can also find treatments &amp; procedures by first letter</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").map(letter => (
                  <Link key={letter} href={`/search?letter=${letter.toLowerCase()}`} style={{ width: "30px", height: "30px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "6px", fontSize: "12px", fontWeight: 700, border: "1px solid #eee", color: "#333", background: "var(--color-surface)", textDecoration: "none" }}>{letter}</Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <LoginModal isOpen={isLoginModalOpen} manageFocus previewOtp onClose={() => setIsLoginModalOpen(false)} onLoginSuccess={() => setIsLoggedIn(true)} />
    </nav>
  );

  return <>
    {hasHeroSpotlight && <HeroTopAtmosphere key={pathname} suppressed={isMenuOpen} />}
    {navigation}
  </>;
}
