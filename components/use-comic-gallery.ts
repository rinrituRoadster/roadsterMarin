"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ComicEntry } from "@/lib/comics";
import { trackEvent } from "@/lib/analytics";

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  kind: "comic" | "last";
};

type Options = { items: ComicEntry[]; lastImageSrc: string };
type NavigationMethod = "initial" | "resume" | "next" | "previous" | "tap" | "slider";

const PREFETCH_COUNT = 5;
const IMAGE_LOAD_TIMEOUT_MS = 5000;
const READ_PROGRESS_KEY = "marin-last-read";

export function useComicGallery({ items, lastImageSrc }: Options) {
  const galleryItems = useMemo<GalleryItem[]>(
    () => [
      ...items.map((item) => ({
        id: item.id,
        src: item.src,
        alt: item.alt,
        kind: "comic" as const,
      })),
      { id: "comic-last", src: lastImageSrc, alt: "Last slide", kind: "last" as const },
    ],
    [items, lastImageSrc],
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasRestoredProgress, setHasRestoredProgress] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [isCurrentImageLoaded, setIsCurrentImageLoaded] = useState(false);
  const [retryVersion, setRetryVersion] = useState(0);
  const prefetchedSources = useRef(new Set<string>());
  const currentItemRef = useRef<GalleryItem | null>(null);
  const navigationMethodRef = useRef<NavigationMethod>("initial");
  const viewSessionRef = useRef(0);
  const trackedViewRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const savedIndex = Number.parseInt(window.localStorage.getItem(READ_PROGRESS_KEY) ?? "", 10);
      if (Number.isInteger(savedIndex)) {
        navigationMethodRef.current = "resume";
        setCurrentIndex(Math.min(Math.max(savedIndex, 0), galleryItems.length - 1));
      }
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
  currentItemRef.current = currentItem;

  useEffect(() => {
    if (!currentItem) return;
    const timeoutId = window.setTimeout(() => {
      if (currentItemRef.current?.src !== currentItem.src || isCurrentImageLoaded) return;
      setFailedImage(currentItem.src);
      setIsCurrentImageLoaded(false);
    }, IMAGE_LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [currentImageSrc, currentItem, isCurrentImageLoaded]);

  const prefetchNextItems = (startIndex: number) => {
    galleryItems.slice(startIndex, startIndex + PREFETCH_COUNT).forEach((item) => {
      if (prefetchedSources.current.has(item.src)) return;
      prefetchedSources.current.add(item.src);

      const image = new window.Image();
      image.onload = () => undefined;
      image.onerror = () => {
        prefetchedSources.current.delete(item.src);
      };
      image.src = item.src;
    });
  };

  const markCurrentImageLoaded = (source: string) => {
    if (currentItemRef.current?.src !== source) return;
    setFailedImage(null);
    setIsCurrentImageLoaded(true);
    const item = currentItemRef.current;
    const viewKey = `${viewSessionRef.current}:${source}`;
    if (item?.kind === "comic" && trackedViewRef.current !== viewKey) {
      trackedViewRef.current = viewKey;
      trackEvent("comic_view", {
        comic_number: item.id.replace(/^comic-/, "").replace(/\.webp$/i, ""),
        navigation_method: navigationMethodRef.current
      });
    }
    window.setTimeout(() => prefetchNextItems(currentIndex), 0);
  };

  const markCurrentImageFailed = (source: string) => {
    if (currentItemRef.current?.src !== source) return;
    setFailedImage(source);
    setIsCurrentImageLoaded(false);
  };

  useEffect(() => {
    if (!currentItem || currentItem.kind !== "comic" || !isCurrentImageLoaded) return;

    let elapsedSeconds = 0;
    const timerId = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      elapsedSeconds += 1;
      if (elapsedSeconds % 10 === 0) {
        trackEvent("comic_time", {
          comic_number: currentItem.id.replace(/^comic-/, "").replace(/\.webp$/i, ""),
          duration_seconds: 10
        });
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [currentItem, isCurrentImageLoaded]);

  const selectIndex = (index: number, navigationMethod: NavigationMethod = "slider") => {
    navigationMethodRef.current = navigationMethod;
    viewSessionRef.current += 1;
    setIsCurrentImageLoaded(false);
    setFailedImage(null);
    setRetryVersion(0);
    setCurrentIndex(Math.min(Math.max(index, 0), galleryItems.length - 1));
  };

  const goToIndex = (nextIndex: number, navigationMethod: NavigationMethod = "tap") => {
    if (!currentItem || nextIndex < 0 || nextIndex >= galleryItems.length || nextIndex === currentIndex) return;
    selectIndex(nextIndex, navigationMethod);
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
    markCurrentImageLoaded,
    markCurrentImageFailed,
    setFailedImage,
    retryCurrentImage: () => {
      setRetryVersion(Date.now());
      setFailedImage(null);
      setIsCurrentImageLoaded(false);
    },
    showPrevious: () => goToIndex(Math.max(currentIndex - 1, 0), "previous"),
    showNext: () => goToIndex(Math.min(currentIndex + 1, galleryItems.length - 1), "next"),
    goToIndex,
    selectIndex,
  };
}
