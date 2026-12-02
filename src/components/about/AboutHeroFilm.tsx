"use client";

import { useEffect, useRef } from "react";

export default function AboutHeroFilm({ className }: { className: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;

    function updatePlayback() {
      if (!video) return;
      if (reducedMotion.matches) {
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
      } else if (inView && !document.hidden) {
        if (!video.hasAttribute("src")) {
          video.src = video.canPlayType('video/webm; codecs="vp9"')
            ? "/videos/about-narayana-health.webm"
            : "/videos/Hero-Video-New.mp4";
        }
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    });
    observer.observe(video);
    reducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      video.pause();
    };
  }, []);

  return (
    <video ref={ref} className={className} poster="/images/about/hero-film-poster.webp"
      muted playsInline loop preload="none" aria-hidden="true" />
  );
}
