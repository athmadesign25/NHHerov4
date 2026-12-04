"use client";

import React, { useEffect, useRef, useState } from "react";
import PinnedStickyShell from "./PinnedStickyShell";
import StickyBreadcrumbBar, {
  BreadcrumbSiblingPage,
  HEALTH_LIBRARY_SIBLING_PAGES,
} from "./StickyBreadcrumbBar";

interface DetailStickyBreadcrumbProps {
  currentTitle: string;
  parentLabel?: string;
  parentHref?: string;
  siblingPages?: BreadcrumbSiblingPage[];
  showCurrentTitleSwitcher?: boolean;
  showLanguageChanger?: boolean;
  motionKey?: string;
  solidSurface?: boolean;
}

/**
 * Scroll-following sticky breadcrumb bar for detail pages.
 * Docks cleanly below <Navbar /> once the hero scrolls past, keeping navigation accessible
 * without adding duplicate sticky scroll boilerplate per detail route.
 */
export default function DetailStickyBreadcrumb({
  currentTitle,
  parentLabel = "Health Library",
  parentHref,
  siblingPages = HEALTH_LIBRARY_SIBLING_PAGES,
  showCurrentTitleSwitcher = false,
  showLanguageChanger = false,
  motionKey = "detail-sticky-breadcrumb",
  solidSurface = false,
}: DetailStickyBreadcrumbProps) {
  const [isPinned, setIsPinned] = useState(false);
  const topSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncPinnedState = () => {
      const sentinel = topSentinelRef.current;
      if (!sentinel) return;
      const topY = sentinel.getBoundingClientRect().top;
      const nearFooter =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 420;
      setIsPinned(topY <= 92 && !nearFooter);
    };

    syncPinnedState();
    window.addEventListener("scroll", syncPinnedState, { passive: true });
    window.addEventListener("resize", syncPinnedState, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncPinnedState);
      window.removeEventListener("resize", syncPinnedState);
    };
  }, []);

  return (
    <>
      <div
        ref={topSentinelRef}
        style={{ height: 1, width: "100%", pointerEvents: "none" }}
        aria-hidden="true"
      />
      <PinnedStickyShell
        isPinned={isPinned}
        motionKey={motionKey}
        gradientBlur={false}
        solidSurface={solidSurface}
      >
        <StickyBreadcrumbBar
          currentTitle={currentTitle}
          parentLabel={parentLabel}
          parentHref={parentHref}
          siblingPages={siblingPages}
          showCurrentTitleSwitcher={showCurrentTitleSwitcher}
          showLanguageChanger={showLanguageChanger}
          onScrollToTop={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
      </PinnedStickyShell>
    </>
  );
}
