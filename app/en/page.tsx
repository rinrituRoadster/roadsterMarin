import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { getComicEntries } from "@/lib/comics";
import { getHeroImages } from "@/lib/hero-images";
import { SITE_URL } from "@/lib/site";
const title = "Marin, the Ghost in a Used Roadster";
const description = "A free Japanese comic about a ghost girl and a used Roadster. Explore the characters, comics, and official LINE stickers.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: `${SITE_URL}/en/`, languages: { ja: `${SITE_URL}/`, en: `${SITE_URL}/en/`, "x-default": `${SITE_URL}/` } },
  openGraph: { title, description, url: `${SITE_URL}/en/`, locale: "en_US", alternateLocale: ["ja_JP"] },
  twitter: { title, description }
};
export default function EnglishPage() {
  return <HomePage locale="en" comics={getComicEntries()} heroImages={getHeroImages()} />;
}
