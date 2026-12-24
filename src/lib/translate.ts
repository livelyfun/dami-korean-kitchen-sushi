const HANGUL_RE = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;

export type SupportedLang = "en" | "ko";
export type TranslationProvider = "glossary" | "google" | "mymemory" | "fallback";

export interface TranslationResult {
  translatedText: string;
  detectedSource: SupportedLang;
  target: SupportedLang;
  provider: TranslationProvider;
}

export interface BilingualPairResult {
  english: string;
  korean: string;
  autoTranslated: "en->ko" | "ko->en" | null;
}

export function containsHangul(text: string): boolean {
  return HANGUL_RE.test(text);
}

export function detectLang(text: string): SupportedLang {
  return containsHangul(text) ? "ko" : "en";
}

export function slugifyText(text: string, fallbackPrefix = "item"): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

// Curated bidirectional Korean Kitchen & Sushi Bar glossary for instant, accurate results
const CULINARY_PAIRS: Array<[string, string]> = [
  // Dishes
  ["Bibimbap", "비빔밥"],
  ["Dolsot Bibimbap", "돌솥 비빔밥"],
  ["Kimchi Jjigae", "김치찌개"],
  ["Beef Bulgogi", "소불고기"],
  ["Bulgogi", "불고기"],
  ["Samgyeopsal", "삼겹살"],
  ["Moksal", "목살"],
  ["Tteokbokki", "떡볶이"],
  ["Japchae", "잡채"],
  ["Haemul Pajeon", "해물파전"],
  ["Pajeon", "파전"],
  ["Kimchi Jeon", "김치전"],
  ["Kimchi Bokkeumbap", "김치볶음밥"],
  ["Kimchi Fried Rice", "김치볶음밥"],
  ["Sundubu Jjigae", "순두부찌개"],
  ["Doenjang Jjigae", "된장찌개"],
  ["Budae Jjigae", "부대찌개"],
  ["Jeyuk Bokkeum", "제육볶음"],
  ["Spicy Pork Belly", "제육볶음"],
  ["Dakgalbi", "닭갈비"],
  ["Galbi", "갈비"],
  ["Yangnyeom Chicken", "양념치킨"],
  ["Mandu", "만두"],
  ["Kimbap", "김밥"],
  ["Gimbap", "김밥"],
  ["Ramyeon", "라면"],
  ["Ramen", "라면"],
  ["Udon", "우동"],
  ["Salmon Sashimi", "연어 사시미"],
  ["Tuna Sashimi", "참치 사시미"],
  ["Sashimi", "사시미"],
  ["Salmon Nigiri", "연어 니기리"],
  ["Nigiri", "니기리"],
  ["Aburi Oshi", "아부리 오시"],
  ["Dragon Roll", "드래곤 롤"],
  ["California Roll", "캘리포니아 롤"],
  ["Tempura", "덴푸라"],
  ["Edamame", "에다마메"],
  ["Miso Soup", "미소국"],
  ["Banchan", "반찬"],
  ["Soju", "소주"],
  ["Makgeolli", "막걸리"],
  // Categories & UI labels
  ["Korean BBQ", "코리안 바비큐"],
  ["Korean B.B.Q", "코리안 바비큐"],
  ["Sushi Bar", "스시 바"],
  ["Lunch Special", "런치 스페셜"],
  ["Lunch Specials", "런치 스페셜"],
  ["Soups & Stews", "국 & 찌개"],
  ["Appetizers", "에피타이저"],
  ["Starters", "전채 요리"],
  ["Noodles & Rice", "면 & 밥"],
  ["Signature Dishes", "시그니처 메뉴"],
  ["Desserts", "디저트"],
  ["Drinks & Soju", "음료 & 소주"],
  ["Beverages", "음료"],
  ["Side Dishes", "반찬"],
  ["Sides", "사이드"],
];

const EN_TO_KO = new Map<string, string>();
const KO_TO_EN = new Map<string, string>();

for (const [en, ko] of CULINARY_PAIRS) {
  const enKey = en.trim().toLowerCase();
  const koKey = ko.trim().toLowerCase();
  if (!EN_TO_KO.has(enKey)) EN_TO_KO.set(enKey, ko);
  if (!KO_TO_EN.has(koKey)) KO_TO_EN.set(koKey, en);
}

// Bounded in-memory translation cache (500 entries max)
const MAX_CACHE_SIZE = 500;
const translationCache = new Map<string, TranslationResult>();

function readCache(key: string): TranslationResult | undefined {
  return translationCache.get(key);
}

function writeCache(key: string, value: TranslationResult): void {
  if (translationCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey !== undefined) {
      translationCache.delete(oldestKey);
    }
  }
  translationCache.set(key, value);
}

async function translateViaGoogle(
  text: string,
  from: SupportedLang,
  to: SupportedLang
): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;

  const data: unknown = await res.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

  const combined = (data[0] as unknown[])
    .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
    .join("")
    .trim();

  return combined || null;
}

async function translateViaMyMemory(
  text: string,
  from: SupportedLang,
  to: SupportedLang
): Promise<string | null> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };

  const translated = data?.responseData?.translatedText?.trim();
  if (!translated) return null;
  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) return null;
  if (data.responseStatus && data.responseStatus !== 200) return null;

  return translated;
}

export async function translateText(
  text: string,
  options?: { from?: "en" | "ko" | "auto"; to?: SupportedLang }
): Promise<TranslationResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      translatedText: "",
      detectedSource: "en",
      target: options?.to ?? "ko",
      provider: "fallback",
    };
  }

  const detectedSource: SupportedLang =
    options?.from && options.from !== "auto" ? options.from : detectLang(trimmed);
  const target: SupportedLang =
    options?.to ?? (detectedSource === "ko" ? "en" : "ko");

  if (detectedSource === target) {
    return {
      translatedText: trimmed,
      detectedSource,
      target,
      provider: "fallback",
    };
  }

  const normalized = trimmed.toLowerCase();
  const cacheKey = `${detectedSource}->${target}:${normalized}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  // Layer 1: Curated culinary glossary
  const glossaryHit =
    detectedSource === "en" && target === "ko"
      ? EN_TO_KO.get(normalized)
      : KO_TO_EN.get(normalized);

  if (glossaryHit) {
    const result: TranslationResult = {
      translatedText: glossaryHit,
      detectedSource,
      target,
      provider: "glossary",
    };
    writeCache(cacheKey, result);
    return result;
  }

  // Layer 2: Google Translate public endpoint
  try {
    const googleText = await translateViaGoogle(trimmed, detectedSource, target);
    if (googleText) {
      const result: TranslationResult = {
        translatedText: googleText,
        detectedSource,
        target,
        provider: "google",
      };
      writeCache(cacheKey, result);
      return result;
    }
  } catch {
    // Fall through to secondary provider
  }

  // Layer 3: MyMemory fallback
  try {
    const myMemoryText = await translateViaMyMemory(trimmed, detectedSource, target);
    if (myMemoryText) {
      const result: TranslationResult = {
        translatedText: myMemoryText,
        detectedSource,
        target,
        provider: "mymemory",
      };
      writeCache(cacheKey, result);
      return result;
    }
  } catch {
    // Fall through to graceful fallback
  }

  // Layer 4: Keep original text so CMS saves never break while offline
  return {
    translatedText: trimmed,
    detectedSource,
    target,
    provider: "fallback",
  };
}

export async function resolveBilingualPair(input: {
  english?: string | null;
  korean?: string | null;
}): Promise<BilingualPairResult> {
  const en = (input.english ?? "").trim();
  const ko = (input.korean ?? "").trim();

  if (!en && !ko) {
    throw new Error("Please enter text in English, Korean, or both.");
  }

  if (en && ko) {
    return {
      english: en,
      korean: ko,
      autoTranslated: null,
    };
  }

  const onlyValue = en || ko;

  // Detect actual script so even if Korean is typed into the English field (or vice versa), both end up in the right columns
  if (containsHangul(onlyValue)) {
    const res = await translateText(onlyValue, { from: "ko", to: "en" });
    return {
      english: res.translatedText,
      korean: onlyValue,
      autoTranslated: "ko->en",
    };
  }

  const res = await translateText(onlyValue, { from: "en", to: "ko" });
  return {
    english: onlyValue,
    korean: res.translatedText,
    autoTranslated: "en->ko",
  };
}
