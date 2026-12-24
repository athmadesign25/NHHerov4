"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import CarouselPagination from "@/components/ui/CarouselPagination";
import RailScrollButton from "@/components/ui/RailScrollButton";
import SectionLink from "@/components/ui/SectionLink";
import styles from "./PhotoBatchGallery.module.css";

export interface PhotoBatchItem {
  id: string;
  src: string;
  caption: string;
  meta?: string;
  albumTitle?: string;
  albumHref?: string;
}

interface PhotoBatchGalleryProps {
  items: PhotoBatchItem[];
  batchSize?: number;
  ariaLabel: string;
  viewerLabel?: string;
  /** Optional external trigger: pass a photo src to open it directly in the lightbox. */
  requestedPhotoSrc?: string | null;
  onRequestedPhotoHandled?: () => void;
}

export default function PhotoBatchGallery({
  items,
  batchSize = 6,
  ariaLabel,
  viewerLabel = "Full screen photo viewer",
  requestedPhotoSrc = null,
  onRequestedPhotoHandled,
}: PhotoBatchGalleryProps) {
  const viewportId = useId();
  const [batchIndex, setBatchIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeThumbRef = useRef<HTMLButtonElement>(null);

  const batches = useMemo(() => {
    const grouped: PhotoBatchItem[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      grouped.push(items.slice(i, i + batchSize));
    }
    return grouped;
  }, [items, batchSize]);

  const totalBatches = batches.length;
  const safeBatchIndex = Math.min(batchIndex, Math.max(0, totalBatches - 1));

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIndex((prev) => {
        if (prev === null || items.length === 0) return null;
        return (prev + delta + items.length) % items.length;
      });
    },
    [items.length],
  );

  const stepBatch = useCallback(
    (delta: number) => {
      setBatchIndex((prev) => {
        const next = prev + delta;
        if (next < 0) return 0;
        if (next >= totalBatches) return Math.max(0, totalBatches - 1);
        return next;
      });
    },
    [totalBatches],
  );

  useEffect(() => {
    if (!requestedPhotoSrc || items.length === 0) return;
    const matched = items.findIndex((item) => item.src === requestedPhotoSrc);
    setLightboxIndex(matched >= 0 ? matched : 0);
    onRequestedPhotoHandled?.();
  }, [requestedPhotoSrc, items, onRequestedPhotoHandled]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lightboxIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (lightboxIndex === null && dialog.open) {
      dialog.close();
    }
  }, [lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    activeThumbRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [lightboxIndex]);

  if (!items.length) return null;

  const activePhoto =
    lightboxIndex !== null && items[lightboxIndex] ? items[lightboxIndex] : null;

  return (
    <>
      <div className={styles.batchCarouselWrap}>
        <div className={styles.batchStage}>
          {totalBatches > 1 && (
            <>
              <RailScrollButton
                direction="previous"
                placement="edge"
                className={`${styles.batchSideArrow} ${styles.batchSideArrowPrev}`}
                aria-label={`Previous ${batchSize} photos`}
                disabled={safeBatchIndex === 0}
                onClick={() => stepBatch(-1)}
              />
              <RailScrollButton
                direction="next"
                placement="edge"
                className={`${styles.batchSideArrow} ${styles.batchSideArrowNext}`}
                aria-label={`Next ${batchSize} photos`}
                disabled={safeBatchIndex >= totalBatches - 1}
                onClick={() => stepBatch(1)}
              />
            </>
          )}

          <div className={styles.batchViewport} id={viewportId}>
            <div
              className={styles.batchTrack}
              style={{ transform: `translateX(-${safeBatchIndex * 100}%)` }}
            >
              {batches.map((batch, bIdx) => (
                <div
                  key={`batch-${bIdx}`}
                  className={styles.batchSlide}
                  aria-hidden={bIdx !== safeBatchIndex}
                >
                  <div
                    className={styles.photoGrid}
                    role="list"
                    aria-label={`${ariaLabel} — batch ${bIdx + 1} of ${totalBatches}`}
                  >
                    {batch.map((photo, localIdx) => {
                      const globalIdx = bIdx * batchSize + localIdx;
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          role="listitem"
                          tabIndex={bIdx === safeBatchIndex ? 0 : -1}
                          className={styles.photoTile}
                          onClick={() => setLightboxIndex(globalIdx)}
                          aria-label={`Open photo ${globalIdx + 1} of ${items.length}: ${photo.caption}`}
                        >
                          <Image
                            src={photo.src}
                            alt={photo.caption}
                            fill
                            sizes="(max-width: 768px) 48vw, 32vw"
                            className={styles.photoTileImage}
                            priority={bIdx === 0 && localIdx < 3}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {totalBatches > 1 && (
          <div className={styles.batchControlsRow}>
            <RailScrollButton
              direction="previous"
              placement="top"
              className={styles.batchInlineArrow}
              aria-label={`Previous ${batchSize} photos`}
              disabled={safeBatchIndex === 0}
              onClick={() => stepBatch(-1)}
            />
            <CarouselPagination
              count={totalBatches}
              activeIndex={safeBatchIndex}
              onSelect={setBatchIndex}
              label="Photo batch"
              controls={viewportId}
            />
            <RailScrollButton
              direction="next"
              placement="top"
              className={styles.batchInlineArrow}
              aria-label={`Next ${batchSize} photos`}
              disabled={safeBatchIndex >= totalBatches - 1}
              onClick={() => stepBatch(1)}
            />
          </div>
        )}
      </div>

      {/* ── Fullscreen Photo Lightbox Dialog ── */}
      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        data-lenis-prevent
        aria-label={viewerLabel}
        onCancel={(event) => {
          event.preventDefault();
          closeLightbox();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeLightbox();
        }}
        onKeyDown={(event) => {
          if (items.length <= 1) return;
          if (event.key === "ArrowRight") {
            event.preventDefault();
            stepLightbox(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            stepLightbox(-1);
          }
        }}
      >
        {activePhoto && lightboxIndex !== null && (
          <div className={styles.lightboxShell}>
            <div className={styles.lightboxTopBar}>
              <div className={styles.lightboxCounterGroup}>
                <span className={styles.lightboxCounter} aria-live="polite">
                  {lightboxIndex + 1} / {items.length}
                </span>
                {activePhoto.albumTitle && (
                  <span className={styles.lightboxAlbumName}>{activePhoto.albumTitle}</span>
                )}
              </div>
              <button
                type="button"
                className={styles.lightboxClose}
                onClick={closeLightbox}
                aria-label="Close photo viewer"
                autoFocus
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.lightboxStage}>
              {items.length > 1 && (
                <button
                  type="button"
                  className={`${styles.lightboxNavBtn} ${styles.lightboxNavPrev}`}
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous photograph"
                >
                  <ChevronLeft size={22} aria-hidden="true" />
                </button>
              )}

              <div className={styles.lightboxImageFrame}>
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  fill
                  sizes="92vw"
                  className={styles.lightboxImg}
                  priority
                />
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  className={`${styles.lightboxNavBtn} ${styles.lightboxNavNext}`}
                  onClick={() => stepLightbox(1)}
                  aria-label="Next photograph"
                >
                  <ChevronRight size={22} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className={styles.lightboxFooter}>
              <div className={styles.lightboxCaptionRow}>
                <div className={styles.lightboxCaptionCopy} aria-live="polite">
                  {activePhoto.meta && (
                    <p className={styles.lightboxCaptionMeta}>{activePhoto.meta}</p>
                  )}
                  <p className={styles.lightboxCaptionText}>{activePhoto.caption}</p>
                </div>

                {activePhoto.albumHref && (
                  <SectionLink
                    href={activePhoto.albumHref}
                    surface="dark"
                    onClick={closeLightbox}
                  >
                    View album
                  </SectionLink>
                )}
              </div>

              {items.length > 1 && (
                <div className={styles.thumbStrip} role="group" aria-label="Choose photograph">
                  {items.map((thumb, idx) => {
                    const isActive = idx === lightboxIndex;
                    return (
                      <button
                        key={thumb.id}
                        ref={isActive ? activeThumbRef : undefined}
                        type="button"
                        className={`${styles.thumbBtn} ${isActive ? styles.thumbBtnActive : ""}`}
                        onClick={() => setLightboxIndex(idx)}
                        aria-label={`View photo ${idx + 1} of ${items.length}`}
                        aria-pressed={isActive}
                      >
                        <Image
                          src={thumb.src}
                          alt=""
                          fill
                          sizes="80px"
                          className={styles.thumbImg}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
