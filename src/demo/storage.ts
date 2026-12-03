import type { UpdateAccountRequest } from "@/api/profileApi";
import type { CreateQuoteRequest } from "@/api/quoteApi";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";

import { sampleProfiles } from "./sampleProfiles";

export interface DemoProfile {
  nickname: string;
  introduction: string;
  birthYear?: number;
  gender?: UpdateAccountRequest["gender"];
}

export interface DemoQuote extends CreateQuoteRequest {
  id: number;
  createDate: string;
  isBookmarked?: boolean;
}

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

const profileKey = "quoteme.portfolio.profile.v1";
const quotesKey = "quoteme.portfolio.quotes.v1";
const sampleBookmarksKey = "quoteme.portfolio.sample-bookmarks.v1";

export function getDemoSampleBookmarks() {
  const ids = read<number[]>(sampleBookmarksKey, [2, 4]);
  return new Set(Array.isArray(ids) ? ids : [2, 4]);
}

export function setDemoSampleBookmark(id: number, bookmarked: boolean) {
  const ids = getDemoSampleBookmarks();
  if (bookmarked) ids.add(id);
  else ids.delete(id);
  localStorage.setItem(sampleBookmarksKey, JSON.stringify([...ids]));
}

type StoredProfile = DemoProfile & { signedOut?: boolean };

function readDemoProfile(): StoredProfile | null {
  const profile = read<StoredProfile | null>(profileKey, null);
  return typeof profile?.nickname === "string" &&
    profile.nickname.trim() &&
    typeof profile.introduction === "string"
    ? profile
    : null;
}

export function getDemoProfile(): DemoProfile | null {
  const profile = readDemoProfile();
  if (!profile) return null;

  const { nickname, introduction, birthYear, gender } = profile;
  // 이전 데모에서 저장한 샘플 이름과 소개가 일치할 때만 샘플 연도를 복원한다.
  const sampleYear = sampleProfiles.find(
    (sample) =>
      sample.nickname === nickname && sample.introduction === introduction
  )?.birthYear;

  return { nickname, introduction, birthYear: birthYear ?? sampleYear, gender };
}

export function hasDemoSession() {
  const profile = readDemoProfile();
  return Boolean(profile && !profile.signedOut);
}

export function saveDemoProfile({
  nickname,
  introduction,
  birthYear,
  gender,
}: DemoProfile) {
  localStorage.setItem(
    profileKey,
    JSON.stringify({ nickname, introduction, birthYear, gender })
  );
}

export function signOutDemo() {
  const profile = getDemoProfile();
  if (profile) {
    localStorage.setItem(
      profileKey,
      JSON.stringify({ ...profile, signedOut: true })
    );
  }
}

export function getDemoQuotes(): DemoQuote[] {
  const quotes = read<DemoQuote[]>(quotesKey, []);
  return Array.isArray(quotes) ? quotes : [];
}

export function findDemoQuoteByDate(date: string, quotes = getDemoQuotes()) {
  return quotes.find(
    (quote) => formatDateToYYYYMMDD(new Date(quote.createDate)) === date
  );
}

export async function changeDemoQuotes<T>(
  change: (quotes: DemoQuote[]) => T
): Promise<T> {
  const save = () => {
    const quotes = getDemoQuotes();
    const result = change(quotes);
    localStorage.setItem(quotesKey, JSON.stringify(quotes));
    return result;
  };
  return navigator.locks ? navigator.locks.request(quotesKey, save) : save();
}
