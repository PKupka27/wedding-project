import type { WeddingContext } from "@/types/wedding";

/**
 * Sdílený kontrakt všech šablon alba.
 * Data jsou strukturálně kompatibilní s TmChapter (tomasMisaPhotos), Chapter (photos)
 * i AlbumChapter (albumPhotos), takže jedna sada dat z API/S3 nakrmí kteroukoli šablonu.
 */
export interface AlbumPhotoData {
  id: string;
  src: string;
  /** náhled (~800 px) – šablony ho mohou použít pro mřížky */
  thumb?: string;
  caption?: string;
  portrait?: boolean;
  /** ohnisko ořezu (CSS object-position) */
  objectPosition?: string;
  /** fotka daru – šablony s „dar“ sekcí ji vynechají z mřížky a ukážou v sekci daru */
  isGift?: boolean;
}

export interface AlbumChapterData {
  id: string;
  title: string;
  subtitle: string;
  photos: AlbumPhotoData[];
}

export interface ThemeProps {
  chapters: AlbumChapterData[];
  /** údaje páru z BE; bez nich šablona ukáže demo údaje */
  wedding?: WeddingContext;
  /** BE API – bez něj vzkazník/lajky běží v demo režimu (localStorage) */
  apiUrl?: string;
  /** titulní fotka; bez ní šablona použije svou demo fotku */
  heroSrc?: string;
  /** ohnisko titulní fotky (CSS object-position), nastavené v Edit Mode */
  heroPosition?: string;
}

/** Šablony převedené z demo dat (data/photos: Chapter má nepovinný podtitul) berou i data z API. */
export type ThemeChapterInput = Omit<AlbumChapterData, "subtitle"> & { subtitle?: string };
export type FlexibleThemeProps = Omit<ThemeProps, "chapters"> & { chapters: ThemeChapterInput[] };
