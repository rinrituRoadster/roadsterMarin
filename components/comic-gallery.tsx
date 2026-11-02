"use client";

import type { CSSProperties } from "react";
import type { ComicEntry } from "@/lib/comics";
import { useComicGallery } from "@/components/use-comic-gallery";

type ComicGalleryProps = {
  items: ComicEntry[];
  lastImageSrc: string;
  xUrl: string;
  loadingImageSrc: string;
  successImageSrc: string;
};

export function ComicGallery({ items, lastImageSrc, xUrl, loadingImageSrc, successImageSrc }: ComicGalleryProps) {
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
      alt={currentItem.alt}
      onLoad={() => {
        gallery.setFailedImage(null);
        gallery.setIsCurrentImageLoaded(true);
      }}
      onError={() => {
        gallery.setFailedImage(currentItem.src);
        gallery.setIsCurrentImageLoaded(false);
      }}
      className={`block h-full w-full rounded-[8px] object-contain transition-opacity duration-300 sm:rounded-[24px] ${gallery.isCurrentImageLoaded ? "opacity-100" : "opacity-0"}`}
    />
  );

  return (
    <div className="space-y-5">
      {gallery.batchPhase !== "idle" ? (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-navy/90 px-6">
          <img
            src={gallery.batchPhase === "loading" ? loadingImageSrc : successImageSrc}
            alt={gallery.batchPhase === "loading" ? "Loading next comics" : "Comics loaded"}
            className={`w-[190px] max-w-[48vw] object-contain sm:w-[230px] ${gallery.batchPhase === "success" ? "animate-pulseSoft" : "animate-reveal"}`}
          />
        </div>
      ) : null}

      <div className="-mx-4 overflow-hidden rounded-[12px] border border-white/10 bg-white/5 p-[2px] shadow-float backdrop-blur-md sm:mx-0 sm:rounded-[28px] sm:p-2">
        {gallery.isCurrentImageFailed ? (
          <div className="flex aspect-[2/3] w-full items-center justify-center rounded-[8px] bg-white/5 px-6 text-center sm:rounded-[24px]">
            <div>
              <p className="text-sm tracking-[0.12em] text-white/70">画像を読み込めませんでした。</p>
              <button type="button" onClick={gallery.retryCurrentImage} className="mt-5 rounded-full border border-mist/60 px-6 py-3 text-xs tracking-[0.2em] text-mist transition hover:bg-white/10">リロード！</button>
            </div>
          </div>
        ) : currentItem.kind === "last" ? (
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[8px] bg-white/5 sm:rounded-[24px]">
            {!gallery.isCurrentImageLoaded ? loadingPlaceholder("最後の画像を読み込み中") : null}
            <img
              key={`${currentItem.src}-${gallery.currentIndex}`}
              src={gallery.currentImageSrc}
              alt={currentItem.alt}
              onLoad={() => gallery.setIsCurrentImageLoaded(true)}
              onError={() => {
                gallery.setFailedImage(currentItem.src);
                gallery.setIsCurrentImageLoaded(false);
              }}
              className={`absolute inset-x-0 top-0 h-auto w-full rounded-[8px] object-contain object-top transition-opacity duration-300 sm:rounded-[24px] ${gallery.isCurrentImageLoaded ? "opacity-100" : "opacity-0"}`}
            />
            <a href={xUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#89cfff]/50 bg-navy/45 px-5 py-3 text-[12px] tracking-[0.18em] text-mist backdrop-blur-sm transition hover:border-[#89cfff] hover:bg-[#89cfff]/10 hover:text-white">Xはこちら</a>
          </div>
        ) : (
          <button
            type="button"
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              gallery.goToIndex(event.clientX - rect.left >= rect.width / 2 ? Math.min(gallery.currentIndex + 1, gallery.galleryItems.length - 1) : Math.max(gallery.currentIndex - 1, 0));
            }}
            className="relative block aspect-[2/3] w-full overflow-hidden rounded-[8px] text-left sm:rounded-[24px]"
          >
            {!gallery.isCurrentImageLoaded ? loadingPlaceholder("漫画を読み込み中") : null}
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
        <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-white/45"><span>1話</span><span>最終</span></div>
        <input
          aria-label="漫画の話数を選択"
          aria-valuetext={`${gallery.currentIndex + 1} / ${gallery.galleryItems.length}`}
          className="comic-progress w-full"
          max={gallery.galleryItems.length - 1}
          min="0"
          onChange={(event) => gallery.selectIndex(Number(event.target.value))}
          step="1"
          style={{ "--progress": `${(gallery.currentIndex / Math.max(gallery.galleryItems.length - 1, 1)) * 100}%` } as CSSProperties}
          type="range"
          value={gallery.currentIndex}
        />
      </div>
    </div>
  );
}
