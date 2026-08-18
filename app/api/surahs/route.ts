import { NextResponse } from "next/server";

const API = "https://api.alquran.cloud/v1";

export async function GET() {
  try {
    const response = await fetch(`${API}/surah`, { next: { revalidate: 604800 } });
    if (!response.ok) throw new Error(`Quran API: ${response.status}`);
    const payload = await response.json();
    return NextResponse.json(payload.data, {
      headers: { "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000" }
    });
  } catch {
    return NextResponse.json({ message: "Suralar ro‘yxatini yuklab bo‘lmadi." }, { status: 502 });
  }
}
