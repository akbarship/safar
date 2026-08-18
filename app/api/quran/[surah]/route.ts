import { NextResponse } from "next/server";

const QURAN_API = "https://api.alquran.cloud/v1";
const QURAN_ENC_API = "https://quranenc.com/api/v1";
const EDITIONS = "quran-uthmani,en.transliteration,ru.kuliev,en.sahih,ar.alafasy";

type CloudAyah = {
  number: number;
  numberInSurah: number;
  text: string;
  audio?: string;
  audioSecondary?: string[];
  juz: number;
  page: number;
};

type CloudEdition = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
  edition: { identifier: string };
  ayahs: CloudAyah[];
};

type MansourAyah = {
  aya: string;
  translation: string;
  footnotes?: string;
};

function plainText(value = "") {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function cellularAudio(value = "") {
  return value.replace(/\/audio\/(?:128|192)\//, "/audio/64/");
}

export async function GET(request: Request, context: { params: Promise<{ surah: string }> }) {
  const { surah: rawSurah } = await context.params;
  const surah = Number(rawSurah);
  const url = new URL(request.url);
  const requestedOffset = Number(url.searchParams.get("offset") || 0);
  const requestedLimit = Number(url.searchParams.get("limit") || 20);
  const offset = Number.isInteger(requestedOffset) ? Math.max(0, requestedOffset) : 0;
  const limit = Number.isInteger(requestedLimit) ? Math.min(40, Math.max(1, requestedLimit)) : 20;

  if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
    return NextResponse.json({ message: "Sura raqami 1–114 oralig‘ida bo‘lishi kerak." }, { status: 400 });
  }

  try {
    const [cloudResponse, uzResponse] = await Promise.all([
      fetch(`${QURAN_API}/surah/${surah}/editions/${EDITIONS}`, {
        next: { revalidate: 2592000 }
      }),
      fetch(`${QURAN_ENC_API}/translation/sura/uzbek_mansour/${surah}`, {
        next: { revalidate: 2592000 }
      })
    ]);

    if (!cloudResponse.ok) throw new Error(`Quran API: ${cloudResponse.status}`);

    const cloudPayload = await cloudResponse.json();
    const editions = cloudPayload.data as CloudEdition[];
    const byEdition = new Map(editions.map((item) => [item.edition.identifier, item]));
    const arabic = byEdition.get("quran-uthmani");
    const reading = byEdition.get("en.transliteration");
    const russian = byEdition.get("ru.kuliev");
    const english = byEdition.get("en.sahih");
    const audio = byEdition.get("ar.alafasy");

    if (!arabic || !reading || !russian || !english || !audio) {
      throw new Error("Required Quran edition is unavailable");
    }

    let mansour: MansourAyah[] = [];
    if (uzResponse.ok) {
      const uzPayload = await uzResponse.json();
      mansour = Array.isArray(uzPayload.result) ? uzPayload.result : [];
    }

    const totalAyahs = arabic.ayahs.length;
    const pagedAyahs = arabic.ayahs.slice(offset, offset + limit).map((ayah, pageIndex) => {
      const index = offset + pageIndex;
      return {
      number: ayah.number,
      numberInSurah: ayah.numberInSurah,
      arabic: ayah.text,
      reading: plainText(reading.ayahs[index]?.text),
      translations: {
        uz: plainText(mansour[index]?.translation) || "Tarjima vaqtincha yuklanmadi.",
        ru: plainText(russian.ayahs[index]?.text),
        en: plainText(english.ayahs[index]?.text)
      },
      footnotes: plainText(mansour[index]?.footnotes),
      audio: cellularAudio(audio.ayahs[index]?.audio || audio.ayahs[index]?.audioSecondary?.[0] || ""),
      juz: ayah.juz,
      page: ayah.page
      };
    });

    const result = {
      number: arabic.number,
      name: arabic.name,
      englishName: arabic.englishName,
      englishNameTranslation: arabic.englishNameTranslation,
      numberOfAyahs: arabic.numberOfAyahs,
      revelationType: arabic.revelationType,
      ayahs: pagedAyahs,
      pagination: {
        offset,
        limit,
        total: totalAyahs,
        hasMore: offset + pagedAyahs.length < totalAyahs
      },
      source: {
        arabic: "Tanzil / Al Quran Cloud",
        uz: "Alouddin Mansur / QuranEnc",
        ru: "Elmir Kuliyev / Al Quran Cloud",
        en: "Saheeh International / Al Quran Cloud",
        audio: "Mishari Rashid al-Afasy / Islamic Network CDN",
        reading: "Tanzil lotin transliteratsiyasi"
      }
    };

    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=2592000, stale-while-revalidate=2592000" }
    });
  } catch {
    return NextResponse.json(
      { message: "Qur’on ma’lumotini yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring." },
      { status: 502 }
    );
  }
}
