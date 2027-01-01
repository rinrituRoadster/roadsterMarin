"use client";

import type { CSSProperties } from "react";
import type { ComicEntry } from "@/lib/comics";
import { useComicGallery } from "@/components/use-comic-gallery";
import { trackEvent } from "@/lib/analytics";

type ComicGalleryProps = {
  items: ComicEntry[];
  locale?: "ja" | "en";
  lastImageSrc: string;
  xUrl: string;
  loadingImageSrc: string;
};

export function ComicGallery({ items, lastImageSrc, xUrl, loadingImageSrc, locale = "ja" }: ComicGalleryProps) {
  const t = (ja: string, en: string) => locale === "en" ? en : ja;
  const gallery = useComicGallery({ items, lastImageSrc });
  const currentItem = gallery.currentItem;

  if (!currentItem) return null;

  const loadingPlaceholder = (alt: string) => (
    <span className="absolute inset-0 z-10 grid place-items-center bg-navy/35">
      <img src={loadingImageSrc} alt={alt} className="w-[120px] max-w-[35%] object-contain opacity-90 sm:w-[160px]" />
    </span>
  );

  const comicImage = (
    <img
      key={`${currentItem.src}-${gallery.currentIndex}`}
      src={gallery.currentImageSrc}
      alt={locale === "en" ? currentItem.kind === "last" ? "Thanks for reading! Follow on X for new episodes, and like or repost to support the creator." : `Marin comic episode ${gallery.currentIndex + 1} (Japanese)` : currentItem.alt}
      loading="eager"
      fetchPriority="high"
      onLoad={() => gallery.markCurrentImageLoaded(currentItem.src)}
      onError={() => gallery.markCurrentImageFailed(currentItem.src)}
      className={`block h-full w-full rounded-[8px] object-contain transition-opacity duration-300 sm:rounded-[24px] ${gallery.isCurrentImageLoaded ? "opacity-100" : "opacity-0"}`}
    />
  );

  return (
    <div className="space-y-5">
      <div className="-mx-4 overflow-hidden rounded-[12px] border border-white/10 bg-white/5 p-[2px] shadow-float backdrop-blur-md sm:mx-0 sm:rounded-[28px] sm:p-2">
        {gallery.isCurrentImageFailed ? (
          <div className="flex aspect-[2/3] w-full items-center justify-center rounded-[8px] bg-white/5 px-6 text-center sm:rounded-[24px]">
            <div>
              <p className="text-sm tracking-[0.12em] text-white/70">{t("画像を読み込めませんでした。", "The image could not be loaded.")}</p>
              <button type="button" onClick={gallery.retryCurrentImage} className="mt-5 rounded-full border border-mist/60 px-6 py-3 text-xs tracking-[0.2em] text-mist transition hover:bg-white/10">{t("リロード！", "Try again")}</button>
            </div>
          </div>
        ) : currentItem.kind === "last" ? (
          <div
            className="relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-[8px] bg-white/5 sm:rounded-[24px]"
            onClick={(event) => {
              if (event.target instanceof HTMLElement && event.target.closest("a")) return;
              const rect = event.currentTarget.getBoundingClientRect();
              if (event.clientX - rect.left < rect.width / 2) {
                gallery.goToIndex(Math.max(gallery.galleryItems.length - 2, 0), "tap");
              }
            }}
          >
            {!gallery.isCurrentImageLoaded ? loadingPlaceholder(t("最後の画像を読み込み中", "Loading the final image")) : null}
            <div className="relative z-10 flex w-full flex-col items-center justify-center gap-5 px-2">
              <img
                key={`${currentItem.src}-${gallery.currentIndex}`}
                src={gallery.currentImageSrc}
                alt={locale === "en" ? currentItem.kind === "last" ? "Thanks for reading! Follow on X for new episodes, and like or repost to support the creator." : `Marin comic episode ${gallery.currentIndex + 1} (Japanese)` : currentItem.alt}
                loading="eager"
                fetchPriority="high"
                onLoad={() => gallery.markCurrentImageLoaded(currentItem.src)}
                onError={() => gallery.markCurrentImageFailed(currentItem.src)}
                className={`block h-auto w-full rounded-[8px] object-contain transition-opacity duration-300 sm:rounded-[24px] ${gallery.isCurrentImageLoaded ? "opacity-100" : "opacity-0"}`}
              />
              <a href={xUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("x_click", { destination: "x" })} className="rounded-full border border-[#89cfff]/50 bg-navy/45 px-5 py-3 text-[12px] tracking-[0.18em] text-mist backdrop-blur-sm transition hover:border-[#89cfff] hover:bg-[#89cfff]/10 hover:text-white">{t("Xはこちら", "Follow on X")}</a>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              gallery.goToIndex(event.clientX - rect.left >= rect.width / 2 ? Math.min(gallery.currentIndex + 1, gallery.galleryItems.length - 1) : Math.max(gallery.currentIndex - 1, 0), "tap");
            }}
            className="relative block aspect-[2/3] w-full overflow-hidden rounded-[8px] text-left sm:rounded-[24px]"
          >
            {!gallery.isCurrentImageLoaded ? loadingPlaceholder(t("漫画を読み込み中", "Loading the comic")) : null}
            {comicImage}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 text-[11px] tracking-[0.28em] text-white/60">
        <button type="button" onClick={gallery.showPrevious} disabled={gallery.isFirst} className="rounded-full border border-white/12 px-4 py-2 transition hover:border-mist/40 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35">PREV</button>
        <div>{String(gallery.currentIndex + 1).padStart(2, "0")} / {String(gallery.galleryItems.length).padStart(2, "0")}</div>
        <button type="button" onClick={gallery.showNext} disabled={gallery.isLast} className="rounded-full border border-white/12 px-4 py-2 transition hover:border-mist/40 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-35">NEXT</button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-white/45"><span>{t("1話", "First episode")}</span><span>{t("最新刊", "Latest")}</span></div>
        <input
          aria-label={t("漫画の話数を選択", "Choose an episode")}
          aria-valuetext={`${gallery.currentIndex + 1} / ${gallery.galleryItems.length}`}
          className="comic-progress w-full"
          max={gallery.galleryItems.length - 1}
          min="0"
          onChange={(event) => gallery.selectIndex(Number(event.target.value), "slider")}
          step="1"
          style={{ "--progress": `${(gallery.currentIndex / Math.max(gallery.galleryItems.length - 1, 1)) * 100}%` } as CSSProperties}
          type="range"
          value={gallery.currentIndex}
        />
      </div>
    </div>
  );
}
