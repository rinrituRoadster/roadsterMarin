import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { getComicEntries } from "@/lib/comics";
import { getHeroImages } from "@/lib/hero-images";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: `${SITE_URL}/`, languages: { ja: `${SITE_URL}/`, en: `${SITE_URL}/en/`, "x-default": `${SITE_URL}/` } } };

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ComicSeries",
  name: "中古車呪縛霊まりんちゃん",
  url: `${SITE_URL}/`,
  description:
    "中古車と海沿いの夜風をテーマにした、無料で読めるノスタルジックロードコメディ4コマ漫画。",
  inLanguage: "ja",
  genre: ["4コマ漫画", "無料漫画", "ロードスター漫画"],
  creator: {
    "@type": "Person",
    name: "@roadsterMarin"
  }
};

export default function Page() {
  const comics = getComicEntries();
  const heroImages = getHeroImages();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <HomePage comics={comics} heroImages={heroImages} />
    </>
  );
}
