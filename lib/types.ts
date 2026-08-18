export type TranslationKey = "uz" | "ru" | "en";

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  arabic: string;
  reading: string;
  translations: Record<TranslationKey, string>;
  footnotes?: string;
  audio: string;
  juz: number;
  page: number;
}

export interface SurahData extends SurahSummary {
  ayahs: Ayah[];
  pagination: {
    offset: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  source: {
    arabic: string;
    uz: string;
    ru: string;
    en: string;
    audio: string;
    reading: string;
  };
}

export interface ReaderSettings {
  arabicSize: number;
  readingSize: number;
  translationSize: number;
  showReading: boolean;
  autoScroll: boolean;
  translation: TranslationKey;
}
