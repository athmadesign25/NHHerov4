"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useFeaturedDoctorsCarousel(dependencyKey: string) {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const geometry = useRef({ stops: [] as number[], max: 0 });
  const [position, setPosition] = useState({ activeIndex: 0, canScrollLeft: false, canScrollRight: false });

  const handleScroll = useCallback(() => {
    const left = trackRef.current?.scrollLeft ?? 0;
    const { stops, max } = geometry.current;
    const canScrollLeft = left > 1;
    const canScrollRight = left < max - 1;
    const activeIndex = canScrollLeft && !canScrollRight
      ? stops.length - 1
      : stops.reduce((nearest, stop, i) => Math.abs(stop - left) < Math.abs(stops[nearest] - left) ? i : nearest, 0);
    setPosition(prev => prev.activeIndex === activeIndex && prev.canScrollLeft === canScrollLeft && prev.canScrollRight === canScrollRight
      ? prev
      : { activeIndex, canScrollLeft, canScrollRight });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const cards = cardRefs.current.filter((card): card is HTMLDivElement => card !== null);
      const first = cards[0]?.offsetLeft ?? 0;
      const stops = cards.map(card => card.offsetLeft - first);
      const lastStop = stops[stops.length - 1] ?? 0;
      geometry.current = { stops, max: Math.min(lastStop, track.scrollWidth - track.clientWidth) };
      handleScroll();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    if (track.firstElementChild) observer.observe(track.firstElementChild);
    return () => observer.disconnect();
  }, [dependencyKey, handleScroll]);

  const scrollTo = (index: number) => {
    const left = geometry.current.stops[index];
    if (left === undefined) return;
    trackRef.current?.scrollTo({
      left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const scrollPrev = () => {
    // On wide screens several trailing cards can already fit at the end of the rail.
    const left = trackRef.current?.scrollLeft ?? 0;
    let index = position.activeIndex - 1;
    while (index > 0 && geometry.current.stops[index] >= left - 1) index--;
    scrollTo(Math.max(0, index));
  };
  const scrollNext = (total: number) => scrollTo(Math.min(total - 1, position.activeIndex + 1));

  return { ...position, trackRef, cardRefs, handleScroll, scrollTo, scrollPrev, scrollNext };
}
