"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";

/**
 * Shared scroll, pagination dot, arrow availability, and margin-fade state
 * for horizontal Featured Doctors carousels across Speciality and Procedure views.
 */
export function useFeaturedDoctorsCarousel(dependencyKey: string) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useCarouselPeekHint(trackRef, dependencyKey);

  const updateEdgeState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(updateEdgeState);
    const settleTimer = window.setTimeout(updateEdgeState, 160);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateEdgeState) : null;
    if (ro && trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", updateEdgeState, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      window.removeEventListener("resize", updateEdgeState);
    };
  }, [dependencyKey, updateEdgeState]);

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    updateEdgeState();

    const { scrollLeft, scrollWidth, clientWidth } = track;
    const validCards = cardRefs.current
      .map((card, idx) => (card ? { card, idx } : null))
      .filter((entry): entry is { card: HTMLDivElement; idx: number } => entry !== null);

    if (!validCards.length) return;

    if (scrollWidth > clientWidth + 10 && scrollLeft >= scrollWidth - clientWidth - 10) {
      setActiveIndex(validCards[validCards.length - 1].idx);
      return;
    }

    const trackRect = track.getBoundingClientRect();
    const trackPaddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    const targetLeft = trackRect.left + trackPaddingLeft;
    let closestIndex = validCards[0].idx;
    let minDiff = Infinity;

    for (const { card, idx } of validCards) {
      const diff = Math.abs(card.getBoundingClientRect().left - targetLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    }

    setActiveIndex(closestIndex);
  }, [updateEdgeState]);

  const scrollTo = useCallback((index: number) => {
    setActiveIndex(index);
    const track = trackRef.current;
    const card = cardRefs.current[index];
    if (track && card) {
      const trackPaddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
      const targetLeft = Math.max(0, card.offsetLeft - trackPaddingLeft);
      track.scrollTo({
        left: targetLeft,
        behavior: "smooth",
      });
    } else if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "start",
      });
    }
  }, []);

  const scrollPrev = useCallback(() => {
    scrollTo(Math.max(0, activeIndex - 1));
  }, [activeIndex, scrollTo]);

  const scrollNext = useCallback(
    (total: number) => {
      scrollTo(Math.min(total - 1, activeIndex + 1));
    },
    [activeIndex, scrollTo]
  );

  return {
    activeIndex,
    canScrollLeft,
    canScrollRight,
    trackRef,
    cardRefs,
    handleScroll,
    scrollTo,
    scrollPrev,
    scrollNext,
  };
}
