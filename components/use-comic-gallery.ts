"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ComicEntry } from "@/lib/comics";

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  kind: "comic" | "last";
};

type Options = { items: ComicEntry[]; lastImageSrc: string };

const ITEMS_PER_PAGE = 5;
const READ_PROGRESS_KEY = "marin-last-read";
const BATCH_LOADING_MS = 900;
const BATCH_SUCCESS_MS = 700;

export function useComicGallery({ items, lastImageSrc }: Options) {
  const galleryItems = useMemo<GalleryItem[]>(() => [
    ...items.map((item) => ({ id: item.id, src: item.src, alt: item.alt, kind: "comic" as const })),
    { id: "comic-last", src: lastImageSrc, alt: "Last slide", kind: "last" as const }
  ], [items, lastImageSrc]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasRestoredProgress, setHasRestoredProgress] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [isCurrentImageLoaded, setIsCurrentImageLoaded] = useState(false);
  const [retryVersion, setRetryVersion] = useState(0);
  const [batchPhase, setBatchPhase] = useState<"idle" | "loading" | "success">("idle");
  const isTransitioning = useRef(false);

  useEffect(() => {
    try {
      const savedIndex = Number.parseInt(window.localStorage.getItem(READ_PROGRESS_KEY) ?? "", 10);
      if (Number.isInteger(savedIndex)) setCurrentIndex(Math.min(Math.max(savedIndex, 0), galleryItems.length - 1));
    } catch {
      // Ignore storage restrictions.
    } finally {
      setHasRestoredProgress(true);
    }
  }, [galleryItems.length]);

  useEffect(() => {
    if (!hasRestoredProgress) return;
    try {
      window.localStorage.setItem(READ_PROGRESS_KEY, String(currentIndex));
    } catch {
      // Ignore storage restrictions.
    }
  }, [currentIndex, hasRestoredProgress]);

  const currentItem = galleryItems[currentIndex] ?? null;
  const currentImageSrc = currentItem
    ? retryVersion > 0
      ? `${currentItem.src}${currentItem.src.includes("?") ? "&" : "?"}retry=${retryVersion}`
      : currentItem.src
    : "";
  const isCurrentImageFailed = currentItem !== null && failedImage === currentItem.src;
  const wait = (duration: number) => new Promise<void>((resolve) => window.setTimeout(resolve, duration));

  const preloadBatch = (targetIndex: number) => {
    const start = Math.floor(targetIndex / ITEMS_PER_PAGE) * ITEMS_PER_PAGE;
    return Promise.all(galleryItems.slice(start, start + ITEMS_PER_PAGE).map((item) => new Promise<string | null>((resolve) => {
      const image = new window.Image();
      image.onload = () => resolve(null);
      image.onerror = () => resolve(item.src);
      image.src = item.src;
    }))).then((failed) => failed.find(Boolean) ?? null);
  };

  const goToIndex = async (nextIndex: number) => {
    if (!currentItem || nextIndex < 0 || nextIndex >= galleryItems.length || nextIndex === currentIndex || isTransitioning.current) return;
    if (Math.floor(currentIndex / ITEMS_PER_PAGE) === Math.floor(nextIndex / ITEMS_PER_PAGE)) {
      setIsCurrentImageLoaded(false);
      setCurrentIndex(nextIndex);
      return;
    }
    isTransitioning.current = true;
    setBatchPhase("loading");
    setIsCurrentImageLoaded(false);
    const [failedSource] = await Promise.all([preloadBatch(nextIndex), wait(BATCH_LOADING_MS)]);
    if (failedSource) {
      setCurrentIndex(nextIndex);
      setFailedImage(failedSource);
      setBatchPhase("idle");
      isTransitioning.current = false;
      return;
    }
    setBatchPhase("success");
    await wait(BATCH_SUCCESS_MS);
    setCurrentIndex(nextIndex);
    setIsCurrentImageLoaded(true);
    setBatchPhase("idle");
    isTransitioning.current = false;
  };

  const selectIndex = (index: number) => {
    setIsCurrentImageLoaded(false);
    setCurrentIndex(Math.min(Math.max(index, 0), galleryItems.length - 1));
    setFailedImage(null);
    setRetryVersion(0);
  };

  return {
    galleryItems,
    currentIndex,
    currentItem,
    currentImageSrc,
    isFirst: currentIndex === 0,
    isLast: galleryItems.length > 0 && currentIndex === galleryItems.length - 1,
    isCurrentImageFailed,
    isCurrentImageLoaded,
    setIsCurrentImageLoaded,
    setFailedImage,
    retryCurrentImage: () => {
      setRetryVersion(Date.now());
      setFailedImage(null);
      setIsCurrentImageLoaded(false);
    },
    batchPhase,
    showPrevious: () => void goToIndex(Math.max(currentIndex - 1, 0)),
    showNext: () => void goToIndex(Math.min(currentIndex + 1, galleryItems.length - 1)),
    goToIndex,
    selectIndex
  };
}
