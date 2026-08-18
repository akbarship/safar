"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  CircleAlert,
  ExternalLink,
  Footprints,
  ListChecks,
  MoonStar,
  PersonStanding,
  RotateCcw,
  Sparkles,
  Sunrise,
  Trophy
} from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import {
  afterPrayer,
  bomdodChapters,
  bomdodSteps,
  extraRakatGuides,
  type LearnerProfile,
  type PrayerChapter,
  prayerTimes,
  preparation
} from "@/lib/prayer-guide";

type PrayerView = "journey" | "times" | "zikr";

const phaseIcons = {
  start: Sparkles,
  standing: PersonStanding,
  bowing: Footprints,
  prostration: MoonStar,
  sitting: BookOpen,
  finish: Trophy
};

const emptyProgress = new Set<string>();

export function PrayerGuide() {
  const [view, setView] = useState<PrayerView>("journey");
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState<Set<string> | null>(null);
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [selectedPrayer, setSelectedPrayer] = useState(0);
  const lessonRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("safar-bomdod-progress-v1") || "[]") as string[];
      const savedProfile = localStorage.getItem("safar-prayer-profile") as LearnerProfile | null;
      const validStepIds = new Set(bomdodSteps.map((item) => item.id));
      setCompleted(new Set(saved.filter((id) => validStepIds.has(id))));
      if (savedProfile === "erkak" || savedProfile === "ayol") setProfile(savedProfile);
    } catch {
      setCompleted(new Set());
    }
  }, []);

  useEffect(() => {
    if (!completed) return;
    localStorage.setItem("safar-bomdod-progress-v1", JSON.stringify([...completed]));
  }, [completed]);

  useEffect(() => {
    if (!profile) return;
    localStorage.setItem("safar-prayer-profile", profile);
  }, [profile]);

  const completedSteps = completed ?? emptyProgress;
  const learnerProfile = profile ?? "erkak";
  const progress = Math.round((completedSteps.size / bomdodSteps.length) * 100);
  const step = bomdodSteps[activeStep];
  const PhaseIcon = phaseIcons[step.phase];
  const profileNote = learnerProfile === "erkak" ? step.men : step.women;
  const allComplete = completedSteps.size === bomdodSteps.length;
  const selectedPrayerData = prayerTimes[selectedPrayer];
  const chapterSteps = bomdodSteps
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.chapter === step.chapter);
  const chapterStepIndex = chapterSteps.findIndex(({ index }) => index === activeStep);

  const nextIncomplete = useMemo(() => {
    const index = bomdodSteps.findIndex((item) => !completedSteps.has(item.id));
    return index === -1 ? 0 : index;
  }, [completedSteps]);

  function openLesson(index: number, shouldScroll = true) {
    setView("journey");
    setActiveStep(index);
    if (shouldScroll) requestAnimationFrame(() => lessonRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function completeStep() {
    setCompleted((current) => new Set(current ?? []).add(step.id));
    if (activeStep < bomdodSteps.length - 1) setActiveStep((current) => current + 1);
  }

  function openChapter(chapter: PrayerChapter) {
    const chapterEntries = bomdodSteps
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.chapter === chapter);
    const firstIncomplete = chapterEntries.find(({ item }) => !completedSteps.has(item.id));
    openLesson(firstIncomplete?.index ?? chapterEntries[0].index, false);
  }

  function resetProgress() {
    setCompleted(new Set());
    setActiveStep(0);
  }

  return (
    <div className="prayer-page">
      <header className="simple-header">
        <div className="brand"><span className="brand-mark">S</span><span>Safar</span></div>
      </header>

      <section className="prayer-hero prayer-hero--quest">
        <div className="prayer-hero__copy">
          <p className="eyebrow">Bomdod · Hanafiy mazhabi</p>
          <h1>Bomdodni boshidan oxirigacha o‘rganing</h1>
          <p>Ikki rakat sunnat, iqoma, ikki rakat farz va yakuniy zikrlar bitta uzluksiz amaliy yo‘lda.</p>
          <button className="hero-lesson-button" onClick={() => openLesson(nextIncomplete)}>
            {progress ? "Darsni davom ettirish" : "Birinchi qadamni boshlash"}
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
        <div className="lesson-progress" style={{ "--lesson-progress": `${progress * 3.6}deg` } as CSSProperties}>
          <div><strong>{progress}%</strong><span>o‘rganildi</span></div>
        </div>
      </section>

      <nav className="prayer-mode-tabs" aria-label="Namoz darsi bo‘limlari">
        <button className={view === "journey" ? "active" : ""} onClick={() => setView("journey")}>
          <Footprints aria-hidden="true" /> Amaliy yo‘l
        </button>
        <button className={view === "times" ? "active" : ""} onClick={() => setView("times")}>
          <ListChecks aria-hidden="true" /> 5 vaqt
        </button>
        <button className={view === "zikr" ? "active" : ""} onClick={() => setView("zikr")}>
          <Sparkles aria-hidden="true" /> Zikrlar
        </button>
      </nav>

      {view === "journey" && (
        <>
          <section className="preparation-card prayer-ready-card">
            <div className="preparation-icon"><Check aria-hidden="true" /></div>
            <div>
              <p className="eyebrow">Boshlashdan oldin</p>
              <h2>Tayyorlik tekshiruvi</h2>
              <div className="ready-checklist">
                {preparation.map((item) => <p key={item}><CheckCircle2 aria-hidden="true" />{item}</p>)}
              </div>
            </div>
          </section>

          <section className="guide-section journey-section">
            <div className="section-heading journey-heading">
              <div><p className="eyebrow">2 sunnat · 2 farz</p><h2>Bomdodning to‘liq tartibi</h2></div>
              <button className="quiet-action" onClick={resetProgress} disabled={!completedSteps.size}>
                <RotateCcw aria-hidden="true" /> Qayta boshlash
              </button>
            </div>

            <div className="journey-chapters" aria-label="Bomdod namozi bo‘limlari">
              {bomdodChapters.map((chapter, index) => {
                const entries = bomdodSteps.filter((item) => item.chapter === chapter.id);
                const completedCount = entries.filter((item) => completedSteps.has(item.id)).length;
                const active = step.chapter === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    className={active ? "active" : ""}
                    onClick={() => openChapter(chapter.id)}
                    aria-label={`${chapter.label}: ${chapter.description}. ${completedCount}/${entries.length} qadam bajarildi`}
                  >
                    <span>{index + 1}</span>
                    <div><strong>{chapter.label}</strong><small>{chapter.description}</small></div>
                    <em>{completedCount}/{entries.length}</em>
                  </button>
                );
              })}
            </div>

            <div className="chapter-route-heading">
              <div><span>Hozirgi bo‘lim</span><strong>{step.chapterLabel}</strong></div>
              <small>{chapterStepIndex + 1}/{chapterSteps.length} qadam</small>
            </div>

            <div className={chapterSteps.length <= 3 ? "prayer-route prayer-route--compact" : "prayer-route"} aria-label={`${step.chapterLabel} bosqichlari`}>
              {chapterSteps.map(({ item, index }, localIndex) => {
                const done = completedSteps.has(item.id);
                const active = index === activeStep;
                return (
                  <button
                    key={item.id}
                    className={`route-stop${done ? " route-stop--done" : ""}${active ? " route-stop--active" : ""}`}
                    onClick={() => openLesson(index, false)}
                    aria-current={active ? "step" : undefined}
                    aria-label={`${localIndex + 1}-qadam: ${item.title}${done ? ", bajarilgan" : ""}`}
                  >
                    <span>{done ? <Check aria-hidden="true" /> : localIndex + 1}</span>
                    <small>{item.title}</small>
                  </button>
                );
              })}
            </div>

            {allComplete && (
              <div className="lesson-complete-banner">
                <Trophy aria-hidden="true" />
                <div><strong>Bomdodning to‘liq tartibi yakunlandi</strong><p>Ikki rakat sunnat, ikki rakat farz va yakuniy zikrlarni ko‘rib chiqdingiz.</p></div>
              </div>
            )}

            <section ref={lessonRef} className="lesson-card" aria-labelledby={`lesson-${step.id}`}>
              <div className="lesson-card__top">
                <div className={`lesson-pose lesson-pose--${step.phase}`}><PhaseIcon aria-hidden="true" /></div>
                <div>
                  <span>{step.chapterLabel} · {chapterStepIndex + 1}/{chapterSteps.length}-qadam</span>
                  <h3 id={`lesson-${step.id}`}>{step.title}</h3>
                  <p>{step.short}</p>
                </div>
                {step.repetitions && <strong className="repeat-chip">{step.repetitions}</strong>}
              </div>

              {(step.men || step.women) && (
                <div className="profile-switch" aria-label="Holat izohi">
                  <span>Kim uchun:</span>
                  <button className={learnerProfile === "erkak" ? "active" : ""} onClick={() => setProfile("erkak")}>Erkak</button>
                  <button className={learnerProfile === "ayol" ? "active" : ""} onClick={() => setProfile("ayol")}>Ayol</button>
                </div>
              )}

              <div className="lesson-block lesson-block--action">
                <span className="lesson-label">Nima qilinadi?</span>
                <p className="lesson-instruction">{step.instruction}</p>
                <ul>{step.details.map((detail) => <li key={detail}><CheckCircle2 aria-hidden="true" />{detail}</li>)}</ul>
              </div>

              {profileNote && (
                <aside className="profile-note">
                  <PersonStanding aria-hidden="true" />
                  <div><strong>{learnerProfile === "erkak" ? "Erkaklar uchun holat" : "Ayollar uchun holat"}</strong><p>{profileNote}</p></div>
                </aside>
              )}

              {step.arabic && (
                <div className="lesson-block lesson-block--recitation">
                  <div className="lesson-label-row">
                    <span className="lesson-label">Nima aytiladi?</span>
                    {step.repetitions && <strong>{step.repetitions}</strong>}
                  </div>
                  <p className="prayer-arabic" lang="ar" dir="rtl">{step.arabic}</p>
                  {step.reading && <div className="dua-line"><span>O‘qilishi</span><p>{step.reading}</p></div>}
                  {step.meaning && <div className="dua-line"><span>Ma’nosi</span><p>{step.meaning}</p></div>}
                </div>
              )}

              {step.additionalRecitations?.map((recitation) => (
                <details className="supplemental-recitation" key={recitation.title}>
                  <summary>{recitation.title}<ArrowRight aria-hidden="true" /></summary>
                  <div>
                    <p className="prayer-arabic" lang="ar" dir="rtl">{recitation.arabic}</p>
                    <div className="dua-line"><span>O‘qilishi</span><p>{recitation.reading}</p></div>
                    {recitation.meaning && <div className="dua-line"><span>Ma’nosi</span><p>{recitation.meaning}</p></div>}
                  </div>
                </details>
              ))}

              {step.tip && <aside className="memory-tip"><Sparkles aria-hidden="true" /><div><strong>Eslab qolish usuli</strong><p>{step.tip}</p></div></aside>}

              <div className="lesson-navigation">
                <button className="lesson-back" onClick={() => setActiveStep((current) => Math.max(0, current - 1))} disabled={activeStep === 0}>
                  <ArrowLeft aria-hidden="true" /> Oldingi
                </button>
                <button className="lesson-done" onClick={completeStep} disabled={allComplete && activeStep === bomdodSteps.length - 1}>
                  {activeStep === bomdodSteps.length - 1
                    ? completedSteps.has(step.id) ? "Bomdod yakunlandi" : "Bomdodni yakunlash"
                    : completedSteps.has(step.id) ? "Keyingi bosqich" : "Tushundim, keyingisi"}
                  {activeStep === bomdodSteps.length - 1 && completedSteps.has(step.id)
                    ? <Trophy aria-hidden="true" />
                    : completedSteps.has(step.id) ? <ArrowRight aria-hidden="true" /> : <Check aria-hidden="true" />}
                </button>
              </div>
            </section>
          </section>

        </>
      )}

      {view === "times" && (
        <section className="prayer-times prayer-times--lesson">
          <div className="section-heading"><div><p className="eyebrow">Bir kecha-kunduzda</p><h2>Besh vaqt namoz</h2></div></div>
          <div className="prayer-selector" role="tablist" aria-label="Namoz vaqtini tanlang">
            {prayerTimes.map((prayer, index) => (
              <button key={prayer.id} role="tab" aria-selected={index === selectedPrayer} className={index === selectedPrayer ? "active" : ""} onClick={() => setSelectedPrayer(index)}>
                {index === 0 ? <Sunrise aria-hidden="true" /> : index === 4 ? <MoonStar aria-hidden="true" /> : <Circle aria-hidden="true" />}
                <span><strong>{prayer.name}</strong><small>{prayer.tone}</small></span>
              </button>
            ))}
          </div>
          <article className="selected-prayer-card">
            <div><p className="eyebrow">{selectedPrayerData.tone}</p><h3>{selectedPrayerData.name} namozi</h3><p>{selectedPrayerData.summary}</p></div>
            <div className="rakat-path">
              {selectedPrayerData.pattern.map((part, index) => <div key={part}><span>{index + 1}</span><strong>{part}</strong></div>)}
            </div>
          </article>

          <div className="section-heading rakat-heading"><div><p className="eyebrow">Asosiy farqlar</p><h2>Rakatlar qanday davom etadi?</h2></div></div>
          <div className="extra-grid extra-grid--detailed">
            {extraRakatGuides.map((item) => <article key={item.title}><strong>{item.title}</strong><p>{item.body}</p></article>)}
          </div>
        </section>
      )}

      {view === "zikr" && (
        <section className="after-prayer-section">
          <div className="section-heading"><div><p className="eyebrow">Namozdan so‘ng</p><h2>Zikr va duolar</h2></div></div>
          <div className="after-prayer-path">
            {afterPrayer.map((item, index) => (
              <article key={item.title}>
                <span>{index + 1}</span>
                <div><strong>{item.title}</strong><p>{item.reading}</p><small>{item.note}</small></div>
              </article>
            ))}
          </div>
        </section>
      )}

      <aside className="religious-note religious-note--source">
        <CircleAlert aria-hidden="true" />
        <div>
          <p>Qo‘llanma Hanafiy mazhabi tartibiga tayangan. Ayrim tafsilotlar mazhabga ko‘ra farq qilishi mumkin; amaliy o‘rganishda ishonchli ustoz yoki imomga murojaat qiling.</p>
          <a href="https://islam.uz/statya/3539" target="_blank" rel="noreferrer">Asosiy manba: Islam.uz maqolasi <ExternalLink aria-hidden="true" /></a>
        </div>
      </aside>
    </div>
  );
}
