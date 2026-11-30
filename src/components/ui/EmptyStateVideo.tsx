"use client";

import React from "react";

export interface EmptyStateVideoProps {
  src: string;
  poster?: string;
  className?: string;
}

/**
 * Split out of EmptyState so that EmptyState itself stays renderable on the
 * server: only the autoplay decision needs the client.
 *
 * `prefers-reduced-motion` cannot be honoured in CSS here. There is no
 * property that stops a <video> -- animation-play-state acts on CSS
 * animations, not media playback -- so the media query has to be read in JS
 * and the autoplay simply not requested. The poster still shows, so the
 * illustration is not lost.
 */
export function EmptyStateVideo({ src, poster, className }: EmptyStateVideoProps) {
  const [animate, setAnimate] = React.useState(false);

  React.useEffect(() => {
    // Starts false and opts in, so SSR and the reduced-motion case agree and
    // the video never autoplays for one frame before being stopped.
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <video
      className={className}
      src={src}
      poster={poster}
      autoPlay={animate}
      loop={animate}
      muted
      playsInline
      aria-hidden="true"
    />
  );
}
