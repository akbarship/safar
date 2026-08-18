"use client";

import {
  ArrowDownToLine,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CloudOff,
  Download,
  Headphones,
  House,
  LoaderCircle,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  X
} from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { syncBookmark, syncProgress, syncSettings } from "@/lib/supabase";
import type { Ayah, ReaderSettings, SurahData, SurahSummary, TranslationKey } from "@/lib/types";

type AppTab = "quran" | "prayer" | "settings";
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type StandaloneNavigator = Navigator & { standalone?: boolean };

const AUDIO_CACHE_NAME = "safar-offline-audio-v1";

const PrayerGuide = dynamic(
  () => import("@/components/prayer-guide").then((module) => module.PrayerGuide),
  { loading: () => <PageSectionSkeleton /> }
);

const DEFAULT_SETTINGS: ReaderSettings = {
  arabicSize: 38,
  readingSize: 16,
  translationSize: 16,
  showReading: true,
  autoScroll: true,
  translation: "uz"
};

const translationMeta: Record<TranslationKey, { short: string; label: string; author: string }> = {
  uz: { short: "O‘Z", label: "O‘zbekcha", author: "Alouddin Mansur" },
  ru: { short: "РУ", label: "Русский", author: "Эльмир Кулиев" },
  en: { short: "EN", label: "English", author: "Saheeh International" }
};

const fallbackSurahs: SurahSummary[] = [
  { number: 1, name: "الفاتحة", englishName: "Al-Faatiha", englishNameTranslation: "The Opening", numberOfAyahs: 7, revelationType: "Meccan" },
  { number: 2, name: "البقرة", englishName: "Al-Baqara", englishNameTranslation: "The Cow", numberOfAyahs: 286, revelationType: "Medinan" },
  { number: 18, name: "الكهف", englishName: "Al-Kahf", englishNameTranslation: "The Cave", numberOfAyahs: 110, revelationType: "Meccan" },
  { number: 36, name: "يس", englishName: "Yaseen", englishNameTranslation: "Yaseen", numberOfAyahs: 83, revelationType: "Meccan" },
  { number: 55, name: "الرحمن", englishName: "Ar-Rahmaan", englishNameTranslation: "The Beneficent", numberOfAyahs: 78, revelationType: "Medinan" },
  { number: 67, name: "الملك", englishName: "Al-Mulk", englishNameTranslation: "The Sovereignty", numberOfAyahs: 30, revelationType: "Meccan" },
  { number: 112, name: "الإخلاص", englishName: "Al-Ikhlaas", englishNameTranslation: "Sincerity", numberOfAyahs: 4, revelationType: "Meccan" },
  { number: 113, name: "الفلق", englishName: "Al-Falaq", englishNameTranslation: "The Daybreak", numberOfAyahs: 5, revelationType: "Meccan" },
  { number: 114, name: "الناس", englishName: "An-Naas", englishNameTranslation: "Mankind", numberOfAyahs: 6, revelationType: "Meccan" }
];

function time(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function cleanName(name: string) {
  return name.replace(/^Al-/, "Al-").replace("Faatiha", "Fotiha").replace("Baqara", "Baqara").replace("Ikhlaas", "Ixlos").replace("Naas", "Nos");
}

function loadStoredSettings() {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("safar-settings") || "{}") };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function prefetchAudio(url: string, signal: AbortSignal) {
  if (!("caches" in globalThis)) return;
  const cache = await caches.open(AUDIO_CACHE_NAME);
  if (await cache.match(url)) return;

  try {
    const response = await fetch(url, { cache: "force-cache", signal });
    if (!response.ok) throw new Error(`Audio CDN: ${response.status}`);
    await cache.put(url, response);
  } catch (reason) {
    if (signal.aborted) throw reason;
    const response = await fetch(url, { mode: "no-cors", cache: "force-cache", signal });
    await cache.put(url, response);
  }
}

export function SafarApp() {
  const [tab, setTab] = useState<AppTab>("quran");
  const [surahs, setSurahs] = useState<SurahSummary[]>(fallbackSurahs);
  const [surahNumber, setSurahNumber] = useState(1);
  const [surah, setSurah] = useState<SurahData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [surahPicker, setSurahPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_SETTINGS);
  const [currentAyah, setCurrentAyah] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(1);
  const [repeatLeft, setRepeatLeft] = useState(1);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [practiceMode, setPracticeMode] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [online, setOnline] = useState(true);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [offlineSurahs, setOfflineSurahs] = useState<Set<number>>(new Set());
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [installDone, setInstallDone] = useState(false);
  const [isStandalonePwa, setIsStandalonePwa] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const activeRef = useRef<HTMLElement | null>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);
  const surahRequestRef = useRef<AbortController | null>(null);
  const audioRequestRef = useRef<AbortController | null>(null);
  const audioPreparingRef = useRef(false);
  const prefetchedAudioRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setSettings(loadStoredSettings());
    setOnline(navigator.onLine);
    const savedBookmarks = JSON.parse(localStorage.getItem("safar-bookmarks") || "[]") as string[];
    setBookmarks(new Set(savedBookmarks));
    const savedOffline = JSON.parse(localStorage.getItem("safar-offline-surahs") || "[]") as number[];
    setOfflineSurahs(new Set(savedOffline));
    const savedProgress = JSON.parse(localStorage.getItem("safar-progress") || "null") as { surah?: number; ayah?: number } | null;
    if (savedProgress?.surah) {
      setSurahNumber(savedProgress.surah);
      setCurrentAyah(Math.max(0, (savedProgress.ayah || 1) - 1));
    }

    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker?.register("/sw.js");
    } else {
      navigator.serviceWorker?.getRegistrations().then((registrations) => registrations.forEach((registration) => registration.unregister()));
    }
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const updateStandaloneMode = () => {
      setIsStandalonePwa(standaloneQuery.matches || (navigator as StandaloneNavigator).standalone === true);
    };
    updateStandaloneMode();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onInstall);
    standaloneQuery.addEventListener("change", updateStandaloneMode);
    return () => {
      surahRequestRef.current?.abort();
      audioRequestRef.current?.abort();
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onInstall);
      standaloneQuery.removeEventListener("change", updateStandaloneMode);
    };
  }, []);

  useEffect(() => {
    fetch("/api/surahs")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: SurahSummary[]) => setSurahs(data))
      .catch(() => undefined);
  }, []);

  const loadSurah = useCallback(async () => {
    surahRequestRef.current?.abort();
    const controller = new AbortController();
    surahRequestRef.current = controller;
    setLoading(true);
    setError("");
    setAudioError("");
    setAudioLoading(false);
    setPlaying(false);
    audioRequestRef.current?.abort();
    audioRef.current?.pause();
    try {
      const response = await fetch(`/api/quran/${surahNumber}?offset=0&limit=20`, { signal: controller.signal });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Sura yuklanmadi.");
      setSurah(body as SurahData);
      setCurrentAyah((value) => Math.min(value, body.ayahs.length - 1));
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setError(reason instanceof Error ? reason.message : "Sura yuklanmadi.");
    } finally {
      if (surahRequestRef.current === controller) setLoading(false);
    }
  }, [surahNumber]);

  useEffect(() => {
    loadSurah();
  }, [loadSurah]);

  const loadMoreAyahs = useCallback(async () => {
    if (!surah?.pagination.hasMore || loadingMoreRef.current) return 0;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const offset = surah.ayahs.length;
      const response = await fetch(`/api/quran/${surah.number}?offset=${offset}&limit=20`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Keyingi oyatlar yuklanmadi.");
      const page = body as SurahData;
      setSurah((current) => {
        if (!current || current.number !== page.number) return current;
        const known = new Set(current.ayahs.map((ayah) => ayah.number));
        const nextAyahs = page.ayahs.filter((ayah) => !known.has(ayah.number));
        return {
          ...current,
          ayahs: [...current.ayahs, ...nextAyahs],
          pagination: page.pagination
        };
      });
      return page.ayahs.length;
    } catch {
      return 0;
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [surah]);

  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || !surah?.pagination.hasMore || tab !== "quran") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMoreAyahs();
      },
      { rootMargin: "700px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMoreAyahs, surah?.pagination.hasMore, tab]);

  useEffect(() => {
    localStorage.setItem("safar-settings", JSON.stringify(settings));
    const timeout = window.setTimeout(() => syncSettings(settings), 800);
    return () => window.clearTimeout(timeout);
  }, [settings]);

  useEffect(() => {
    if (!surah?.ayahs[currentAyah]) return;
    const progress = { surah: surah.number, ayah: surah.ayahs[currentAyah].numberInSurah };
    localStorage.setItem("safar-progress", JSON.stringify(progress));
    const timeout = window.setTimeout(() => syncProgress(progress.surah, progress.ayah), 1000);
    return () => window.clearTimeout(timeout);
  }, [currentAyah, surah]);

  useEffect(() => {
    const audio = audioRef.current;
    const ayah = surah?.ayahs[currentAyah];
    if (!audio || !ayah?.audio || !playing) return;

    audioRequestRef.current?.abort();
    setAudioError("");
    if (audio.dataset.sourceUrl !== ayah.audio) {
      audioPreparingRef.current = true;
      setAudioLoading(true);
      setCurrentTime(0);
      setDuration(0);
      audio.pause();
      audio.src = ayah.audio;
      audio.dataset.sourceUrl = ayah.audio;
      audio.load();
    }

    let cancelled = false;
    audio.play()
      .then(() => {
        if (cancelled) return;
        audioPreparingRef.current = false;
        setAudioLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        audioPreparingRef.current = false;
        setAudioLoading(false);
        setAudioError("Audio ijrosi boshlanmadi. Qayta urinib ko‘ring.");
        setPlaying(false);
        delete audio.dataset.sourceUrl;
      });

    return () => {
      cancelled = true;
      audioRequestRef.current?.abort();
    };
  }, [currentAyah, playing, surah]);

  function maybePrefetchNextAyah(audio: HTMLAudioElement) {
    if (!surah || !playing || audio.buffered.length === 0) return;
    const nextUrl = surah.ayahs[currentAyah + 1]?.audio;
    if (!nextUrl || prefetchedAudioRef.current.has(nextUrl)) return;

    const bufferedUntil = audio.buffered.end(audio.buffered.length - 1);
    const fullyBuffered = Number.isFinite(audio.duration) && bufferedUntil >= audio.duration - 0.25;
    if (!fullyBuffered && bufferedUntil - audio.currentTime < 6) return;

    prefetchedAudioRef.current.add(nextUrl);
    const controller = new AbortController();
    audioRequestRef.current?.abort();
    audioRequestRef.current = controller;
    void prefetchAudio(nextUrl, controller.signal).catch(() => {
      prefetchedAudioRef.current.delete(nextUrl);
    });
  }

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    if (playing && settings.autoScroll) {
      activeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentAyah, playing, settings.autoScroll]);

  const filteredSurahs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return surahs;
    return surahs.filter((item) => `${item.number} ${item.englishName} ${item.englishNameTranslation} ${item.name}`.toLowerCase().includes(query));
  }, [search, surahs]);

  const selectedSurahSummary = useMemo(() => surahs.find((item) => item.number === surahNumber), [surahNumber, surahs]);
  const heroSurah = loading ? selectedSurahSummary : surah || selectedSurahSummary;
  const activeAyah = surah?.ayahs[currentAyah];

  function changeTab(nextTab: AppTab) {
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectSurah(number: number) {
    setSurahNumber(number);
    setCurrentAyah(0);
    setSurahPicker(false);
    setSearch("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function stopAudio() {
    audioRequestRef.current?.abort();
    audioPreparingRef.current = false;
    audioRef.current?.pause();
    setAudioLoading(false);
    setPlaying(false);
  }

  function playAyah(index: number) {
    if (!surah?.ayahs[index]?.audio) return;
    if (currentAyah === index && playing) {
      stopAudio();
      return;
    }
    audioRequestRef.current?.abort();
    audioPreparingRef.current = true;
    audioRef.current?.pause();
    setAudioError("");
    setRepeatLeft(repeat);
    setCurrentAyah(index);
    setPlaying(true);
  }

  async function stepAyah(direction: -1 | 1) {
    if (!surah) return;
    audioRequestRef.current?.abort();
    audioPreparingRef.current = true;
    audioRef.current?.pause();
    setAudioError("");
    setRepeatLeft(repeat);
    if (direction === 1 && currentAyah === surah.ayahs.length - 1 && surah.pagination.hasMore) {
      const previousLength = surah.ayahs.length;
      const added = await loadMoreAyahs();
      if (added > 0) {
        setCurrentAyah(previousLength);
        setPlaying(true);
      } else audioPreparingRef.current = false;
      return;
    }
    setCurrentAyah((value) => Math.min(surah.ayahs.length - 1, Math.max(0, value + direction)));
    setPlaying(true);
  }

  async function handleEnded() {
    if (!surah) return;
    if (repeatLeft > 1) {
      setRepeatLeft((value) => value - 1);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      return;
    }
    setRepeatLeft(repeat);
    if (currentAyah < surah.ayahs.length - 1) {
      setCurrentAyah((value) => value + 1);
      setPlaying(true);
    } else if (surah.pagination.hasMore) {
      const previousLength = surah.ayahs.length;
      const added = await loadMoreAyahs();
      if (added > 0) {
        setCurrentAyah(previousLength);
        setPlaying(true);
      } else setPlaying(false);
    } else setPlaying(false);
  }

  function toggleBookmark(ayah: Ayah) {
    if (!surah) return;
    const key = `${surah.number}:${ayah.numberInSurah}`;
    const next = new Set(bookmarks);
    const willSave = !next.has(key);
    if (willSave) next.add(key);
    else next.delete(key);
    setBookmarks(next);
    localStorage.setItem("safar-bookmarks", JSON.stringify([...next]));
    syncBookmark(surah.number, ayah.numberInSurah, willSave);
  }

  async function downloadForOffline() {
    if (!isStandalonePwa || !surah || !("caches" in window)) return;
    setDownloadProgress(0);
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const urls: string[] = [];
      const pageCount = Math.ceil(surah.numberOfAyahs / 40);
      for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
        const response = await fetch(`/api/quran/${surah.number}?offset=${pageIndex * 40}&limit=40`);
        if (!response.ok) throw new Error("Offline matn yuklanmadi.");
        const page = await response.json() as SurahData;
        urls.push(...page.ayahs.map((ayah) => ayah.audio).filter(Boolean));
        setDownloadProgress(Math.round(((pageIndex + 1) / pageCount) * 15));
      }
      for (let index = 0; index < urls.length; index += 1) {
        const url = urls[index];
        if (!(await cache.match(url))) {
          const response = await fetch(url, { mode: "no-cors" });
          await cache.put(url, response);
        }
        setDownloadProgress(15 + Math.round(((index + 1) / urls.length) * 85));
      }
      const next = new Set(offlineSurahs).add(surah.number);
      setOfflineSurahs(next);
      localStorage.setItem("safar-offline-surahs", JSON.stringify([...next]));
    } catch {
      setError("Audioni offline saqlash tugamadi. Internet va qurilma xotirasini tekshiring.");
    } finally {
      window.setTimeout(() => setDownloadProgress(null), 1200);
    }
  }

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstallDone(true);
    setInstallPrompt(null);
  }

  return (
    <div className="app-shell">
      <audio
        ref={audioRef}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPlaying={() => { audioPreparingRef.current = false; setAudioLoading(false); }}
        onWaiting={() => { if (playing) setAudioLoading(true); }}
        onProgress={(event) => maybePrefetchNextAyah(event.currentTarget)}
        onCanPlay={(event) => maybePrefetchNextAyah(event.currentTarget)}
        onPause={(event) => {
          const audio = event.currentTarget;
          if (!audioPreparingRef.current && !audio.ended && (!Number.isFinite(audio.duration) || audio.currentTime < audio.duration)) {
            setPlaying(false);
          }
        }}
        onEnded={handleEnded}
        preload="auto"
      />

      <aside className="desktop-rail" aria-label="Asosiy bo‘limlar">
        <div className="brand brand--rail"><span className="brand-mark">S</span><span>Safar</span></div>
        <nav>
          <NavButton active={tab === "quran"} icon={<BookOpen />} label="Qur’on" onClick={() => changeTab("quran")} />
          <NavButton active={tab === "prayer"} icon={<House />} label="Namoz" onClick={() => changeTab("prayer")} />
          <NavButton active={tab === "settings"} icon={<Settings2 />} label="Sozlamalar" onClick={() => changeTab("settings")} />
        </nav>
        <div className="rail-status"><span className={online ? "status-dot" : "status-dot status-dot--off"} />{online ? "Onlayn" : "Offline"}</div>
      </aside>

      <main className={(playing || audioError) && tab === "quran" ? "main-content main-content--player" : "main-content"}>
        {tab === "quran" && (
          <>
            <header className="topbar">
              <div className="brand"><span className="brand-mark">S</span><span>Safar</span></div>
              <div className="top-actions">
                {!online && <span className="offline-pill"><CloudOff size={14} /> Offline</span>}
                <button className="icon-button" onClick={() => setSurahPicker(true)} aria-label="Suralar ro‘yxati"><Menu /></button>
              </div>
            </header>

            <section className="surah-hero">
              <div>
                <p className="eyebrow">{heroSurah ? `${heroSurah.numberOfAyahs} oyat · ${heroSurah.revelationType === "Meccan" ? "Makka" : "Madina"}` : "Qur’oni Karim"}</p>
                <button className="surah-title-button" onClick={() => setSurahPicker(true)}>
                  <span>{heroSurah ? cleanName(heroSurah.englishName) : "Sura"}</span><ChevronDown />
                </button>
                <p className="surah-subtitle">{heroSurah?.englishNameTranslation || "Tinglang, takrorlang va yodlang"}</p>
              </div>
              <div className="hero-arabic" lang="ar" dir="rtl">{heroSurah?.name || "القرآن الكريم"}</div>
            </section>

            <section className="reader-toolbar" aria-label="O‘qish boshqaruvlari">
              <div className="translation-tabs" role="tablist">
                {(Object.keys(translationMeta) as TranslationKey[]).map((key) => (
                  <button key={key} className={settings.translation === key ? "active" : ""} onClick={() => setSettings((value) => ({ ...value, translation: key }))}>
                    {translationMeta[key].short}
                  </button>
                ))}
              </div>
              <button className={practiceMode ? "tool-button tool-button--active" : "tool-button"} onClick={() => setPracticeMode((value) => !value)}>
                <Sparkles /> <span>Mashq</span>
              </button>
              <button className="tool-button" onClick={() => changeTab("settings")}><SlidersHorizontal /><span>Matn</span></button>
              <button
                className={offlineSurahs.has(surahNumber) ? "tool-button tool-button--saved" : "tool-button"}
                onClick={downloadForOffline}
                disabled={!isStandalonePwa || loading || !surah || downloadProgress !== null}
                title={!isStandalonePwa ? "Yuklab olish uchun Safar’ni bosh ekranga o‘rnating." : undefined}
              >
                {downloadProgress !== null ? <LoaderCircle className="spin" /> : offlineSurahs.has(surahNumber) ? <Check /> : <Download />}
                <span>{downloadProgress !== null ? `${downloadProgress}%` : offlineSurahs.has(surahNumber) ? "Saqlandi" : "Yuklab olish"}</span>
              </button>
            </section>

            {practiceMode && (
              <section className="practice-note">
                <div className="practice-icon"><Headphones /></div>
                <div><strong>Yodlash mashqi</strong><p>Tarjima yashiriladi. Oyatni tinglab takrorlang, so‘ng javobni oching.</p></div>
                <button onClick={() => setRevealed(new Set())}>Yopish</button>
              </section>
            )}

            <section className="ayah-list" style={{ "--arabic-size": `${settings.arabicSize}px`, "--reading-size": `${settings.readingSize}px`, "--translation-size": `${settings.translationSize}px` } as React.CSSProperties}>
              {loading && <ReaderSkeleton count={3} />}
              {!loading && error && <ErrorState message={error} retry={loadSurah} />}
              {!loading && !error && surah?.ayahs.map((ayah, index) => {
                const active = currentAyah === index;
                const key = `${surah.number}:${ayah.numberInSurah}`;
                const reveal = !practiceMode || revealed.has(ayah.numberInSurah);
                return (
                  <article
                    key={ayah.number}
                    ref={active ? (node) => { activeRef.current = node; } : undefined}
                    className={active && playing ? "ayah-card ayah-card--playing" : active ? "ayah-card ayah-card--active" : "ayah-card"}
                    onClick={() => practiceMode && !reveal && setRevealed((values) => new Set(values).add(ayah.numberInSurah))}
                  >
                    <div className="ayah-card__top">
                      <span className="ayah-number">{surah.number}:{ayah.numberInSurah}</span>
                      <div className="ayah-actions">
                        <button onClick={(event) => { event.stopPropagation(); toggleBookmark(ayah); }} className={bookmarks.has(key) ? "icon-button icon-button--saved" : "icon-button"} aria-label="Oyatni saqlash">
                          <Bookmark fill={bookmarks.has(key) ? "currentColor" : "none"} />
                        </button>
                        <button onClick={(event) => { event.stopPropagation(); playAyah(index); }} className={active && playing ? "ayah-play ayah-play--active" : "ayah-play"} aria-label={active && playing ? "To‘xtatish" : "Oyatni tinglash"}>
                          {active && playing ? <Pause /> : <Play />}
                        </button>
                      </div>
                    </div>
                    <p className="arabic-text" dir="rtl" lang="ar">{ayah.arabic}</p>
                    {settings.showReading && <p className="reading-text">{ayah.reading}</p>}
                    <div className={reveal ? "translation-block" : "translation-block translation-block--hidden"}>
                      <span>{translationMeta[settings.translation].author}</span>
                      {reveal ? <p>{ayah.translations[settings.translation]}</p> : <button>Tarjimani ko‘rish</button>}
                      {reveal && settings.translation === "uz" && ayah.footnotes && (
                        <details className="tafsir-note" onClick={(event) => event.stopPropagation()}>
                          <summary>Izoh va tafsir</summary>
                          <p>{ayah.footnotes}</p>
                        </details>
                      )}
                    </div>
                    {active && playing && <div className="now-reading"><Volume2 /> {audioLoading ? "Ulanmoqda" : "Hozir o‘qilmoqda"} <span>{time(currentTime)} / {time(duration)}</span></div>}
                  </article>
                );
              })}
              {!loading && !error && surah?.pagination.hasMore && (
                <div ref={loadMoreSentinelRef} className="load-more-sentinel" aria-live="polite">
                  {loadingMore && <ReaderSkeleton count={2} compact />}
                </div>
              )}
            </section>

            {!loading && surah && !surah.pagination.hasMore && <footer className="source-note">Qur’on matni va tarjimalar manbasi: Tanzil, QuranEnc va Al Quran Cloud. Tarjima Qur’on matnining o‘rnini bosmaydi.</footer>}
          </>
        )}

        {tab === "prayer" && <PrayerGuide />}
        {tab === "settings" && (
          <SettingsPanel
            settings={settings}
            onChange={setSettings}
            installAvailable={Boolean(installPrompt)}
            installDone={installDone}
            onInstall={installApp}
          />
        )}
      </main>

      {(playing || audioError) && tab === "quran" && activeAyah && (
        <section className="audio-player" aria-label="Qur’on audio pleeri">
          <div className="audio-player__meta">
            <span>{surah ? cleanName(surah.englishName) : "Sura"} · {activeAyah.numberInSurah}-oyat</span>
            <strong>{audioLoading ? "Ulanmoqda…" : audioError || (repeatLeft < repeat ? `${repeat - repeatLeft + 1}/${repeat} takror` : translationMeta[settings.translation].author)}</strong>
          </div>
          <div className="audio-progress">
            <input aria-label="Audio vaqti" type="range" min="0" max={duration || 0} step="0.1" value={currentTime} disabled={Boolean(audioError)} onChange={(event) => { if (audioRef.current) audioRef.current.currentTime = Number(event.target.value); }} />
          </div>
          <div className="audio-player__controls">
            <button className="compact-control" onClick={() => { const speeds = [0.75, 0.9, 1, 1.15]; const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length]; setSpeed(next); if (audioRef.current) audioRef.current.playbackRate = next; }}>{speed}×</button>
            <button className="player-skip" onClick={() => stepAyah(-1)} disabled={currentAyah === 0}><ChevronLeft /></button>
            <button className="player-main" aria-label={playing ? "To‘xtatish" : "Ijro etish"} onClick={() => { if (playing) stopAudio(); else { setAudioError(""); setPlaying(true); } }}>{playing ? <Pause /> : <Play />}</button>
            <button className="player-skip" onClick={() => stepAyah(1)} disabled={!surah || (currentAyah === surah.ayahs.length - 1 && !surah.pagination.hasMore)}><ChevronRight /></button>
            <button className="compact-control compact-control--repeat" onClick={() => { const next = repeat === 1 ? 3 : repeat === 3 ? 5 : 1; setRepeat(next); setRepeatLeft(next); }}><RotateCcw />{repeat}</button>
          </div>
        </section>
      )}

      <nav className="mobile-nav" aria-label="Asosiy bo‘limlar">
        <NavButton active={tab === "quran"} icon={<BookOpen />} label="Qur’on" onClick={() => changeTab("quran")} />
        <NavButton active={tab === "prayer"} icon={<House />} label="Namoz" onClick={() => changeTab("prayer")} />
        <NavButton active={tab === "settings"} icon={<Settings2 />} label="Sozlamalar" onClick={() => changeTab("settings")} />
      </nav>

      {surahPicker && (
        <div className="sheet-backdrop" onMouseDown={() => setSurahPicker(false)}>
          <section className="surah-sheet" onMouseDown={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Surani tanlash">
            <div className="sheet-handle" />
            <div className="sheet-title"><div><p className="eyebrow">114 sura</p><h2>Surani tanlang</h2></div><button className="icon-button" onClick={() => setSurahPicker(false)} aria-label="Yopish"><X /></button></div>
            <label className="search-field"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Sura nomi yoki raqami" autoFocus /></label>
            <div className="surah-list">
              {filteredSurahs.map((item) => (
                <button key={item.number} onClick={() => selectSurah(item.number)} className={surahNumber === item.number ? "surah-row surah-row--active" : "surah-row"}>
                  <span className="surah-index-wrap">
                    <span className="surah-index">{item.number}</span>
                    {offlineSurahs.has(item.number) && <span className="offline-check" aria-label="Yuklangan"><ArrowDownToLine /></span>}
                  </span>
                  <span className="surah-row__name"><strong>{cleanName(item.englishName)}</strong><small>{item.numberOfAyahs} oyat · {item.revelationType === "Meccan" ? "Makka" : "Madina"}</small></span>
                  <span className="surah-row__arabic" dir="rtl" lang="ar">{item.name}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void }) {
  return <button className={active ? "nav-button nav-button--active" : "nav-button"} onClick={onClick}>{icon}<span>{label}</span></button>;
}

function ReaderSkeleton({ count, compact = false }: { count: number; compact?: boolean }) {
  return (
    <div className={compact ? "skeleton-group skeleton-group--compact" : "skeleton-group"} aria-label="Oyatlar yuklanmoqda" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="ayah-skeleton" key={index} aria-hidden="true">
          <div className="skeleton-top"><span /><i /><i /></div>
          <div className="skeleton-arabic"><span /><span /></div>
          <div className="skeleton-reading" />
          <div className="skeleton-rule" />
          <div className="skeleton-copy"><span /><span /><span /></div>
        </div>
      ))}
    </div>
  );
}

function PageSectionSkeleton() {
  return (
    <div className="page-section-skeleton" aria-label="Bo‘lim yuklanmoqda" aria-busy="true">
      <div className="page-skeleton-brand" />
      <div className="page-skeleton-hero"><span /><span /><span /></div>
      <div className="page-skeleton-title" />
      <div className="page-skeleton-rows"><span /><span /><span /></div>
    </div>
  );
}

function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return <div className="error-state"><CircleAlert /><strong>Ma’lumot ochilmadi</strong><p>{message}</p><button onClick={retry}>Qayta urinish</button></div>;
}

function SettingsPanel({ settings, onChange, installAvailable, installDone, onInstall }: { settings: ReaderSettings; onChange: (settings: ReaderSettings) => void; installAvailable: boolean; installDone: boolean; onInstall: () => void }) {
  const sizeControl = (label: string, key: "arabicSize" | "readingSize" | "translationSize", min: number, max: number) => (
    <div className="size-row"><div><strong>{label}</strong><span>{settings[key]} px</span></div><div className="size-controls"><button onClick={() => onChange({ ...settings, [key]: Math.max(min, settings[key] - 2) })}><Minus /></button><input type="range" min={min} max={max} step="1" value={settings[key]} onChange={(event) => onChange({ ...settings, [key]: Number(event.target.value) })} /><button onClick={() => onChange({ ...settings, [key]: Math.min(max, settings[key] + 2) })}><Plus /></button></div></div>
  );
  return (
    <div className="settings-page">
      <header className="simple-header"><div className="brand"><span className="brand-mark">S</span><span>Safar</span></div></header>
      <section className="settings-hero"><p className="eyebrow">Shaxsiy ko‘rinish</p><h1>O‘qishni o‘zingizga moslang</h1><p>Sozlamalar shu qurilmada saqlanadi. Supabase ulanganida ular avtomatik sinxronlanadi.</p></section>
      <section className="settings-card"><div className="section-heading"><div><p className="eyebrow">Matn</p><h2>Hajm va ko‘rinish</h2></div></div>{sizeControl("Arabcha matn", "arabicSize", 26, 58)}{sizeControl("O‘zbekcha o‘qilish", "readingSize", 13, 26)}{sizeControl("Tarjima", "translationSize", 13, 26)}<Toggle label="O‘zbekcha o‘qilishni ko‘rsatish" checked={settings.showReading} onChange={(checked) => onChange({ ...settings, showReading: checked })} /><Toggle label="Audio bilan oyatga avtomatik o‘tish" checked={settings.autoScroll} onChange={(checked) => onChange({ ...settings, autoScroll: checked })} /></section>
      <section className="settings-card"><div className="section-heading"><div><p className="eyebrow">Ilova</p><h2>Safarga tayyorlash</h2></div></div><div className="install-row"><div className="install-icon"><ArrowDownToLine /></div><div><strong>Bosh ekranga o‘rnatish</strong><p>Safar oddiy ilovadek, alohida oynada ochiladi.</p></div><button onClick={onInstall} disabled={!installAvailable}>{installDone ? "O‘rnatildi" : installAvailable ? "O‘rnatish" : "Brauzer menyusi"}</button></div><div className="install-row"><div className="install-icon"><Download /></div><div><strong>Yuklangan suralar</strong><p>Safar PWA sifatida ochilganda Qur’on bo‘limidagi “Yuklab olish” tugmasi matn va audioni qurilmaga saqlaydi.</p></div></div></section>
      <section className="settings-card sources-card"><div className="section-heading"><div><p className="eyebrow">Manbalar</p><h2>Ishonchli matnlar</h2></div></div><p>Arabcha matn: Tanzil. O‘zbekcha tarjima: Alouddin Mansur (QuranEnc). Ruscha: Elmir Kuliyev. Inglizcha: Saheeh International. Qiroat: Mishari Rashid al-Afasy.</p><p className="translit-warning">Lotincha o‘qilish yordamchi vosita. To‘g‘ri tajvid va makhraj uchun qori yoki ustozdan eshitib o‘rganing.</p></section>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="toggle-row"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><i /></label>;
}
