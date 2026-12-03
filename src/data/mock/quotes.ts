import type { QuoteTag } from "@/types/feed.type";

import { MOCK_PROFILE_IMAGE } from "./profile";

export const mockQuoteTagRequestsByQuoteId: Record<
  number,
  Array<{
    requestId: number;
    requesterId: number;
    requesterName: string;
  }>
> = {
  1: [
    { requestId: 101, requesterId: 2, requesterName: "윤슬" },
    { requestId: 102, requesterId: 8, requesterName: "소연" },
  ],
};

export const mockArchiveBookmarkIds = new Set([6]);

export const mockMyTagRequestStatusByQuoteId: Record<
  number,
  "NONE" | "PENDING" | "ACCEPTED" | "REJECTED"
> = {};

export const mockAiUsage = {
  used: 0,
  remaining: 1,
  limit: 1,
};

export const mockMyQuoteTags: QuoteTag[] = [
  { memberId: 91, nickname: "다은", profileImage: MOCK_PROFILE_IMAGE },
  { memberId: 92, nickname: "도하", profileImage: MOCK_PROFILE_IMAGE },
];

export const mockMyQuoteIsBookmarked = false;

export const mockFeedQuotes = [
  {
    id: 2,
    quoteId: 2,
    authorNickname: "윤슬",
    authorMemberId: 2,
    demoMinutesAgo: 52,
    authorIntroduction: "산책길에 떠오른 생각을 적어요.",
    content: "하루를 다 채우지 않아도 하루는 충분하다",
    taggedNicknames: ["서하", "여울", "지안"],
    taggedMembers: ["서하", "여울", "지안"],
    isLiked: false,
    isBookmarked: false,
    isFriendQuote: true,
    timeAgo: "19시간 전",
    createDate: "2025-11-03T19:02:00",
  },
  {
    id: 3,
    quoteId: 3,
    authorNickname: "이든",
    authorMemberId: 6,
    demoMinutesAgo: 11,
    authorIntroduction: "읽고 오래 남은 문장을 모아요.",
    authorProfileImage: MOCK_PROFILE_IMAGE,
    content: "내일의 나는 오늘의 기록에서 시작된다",
    taggedNicknames: [],
    taggedMembers: [],
    isLiked: false,
    isBookmarked: false,
    isFriendQuote: true,
    timeAgo: "1시간 전",
    createDate: "2025-11-03T19:02:00",
  },
  {
    id: 4,
    quoteId: 4,
    authorNickname: "서하",
    authorMemberId: 3,
    demoMinutesAgo: 34,
    authorIntroduction: "동네에서 만난 풍경을 적어요.",
    authorProfileImage: MOCK_PROFILE_IMAGE,
    content: "느린 걸음도 방향이 있으면 충분하다",
    taggedNicknames: ["윤슬"],
    taggedMembers: ["윤슬"],
    isLiked: false,
    isBookmarked: true,
    isFriendQuote: true,
    timeAgo: "3시간 전",
    createDate: "2025-11-03T19:02:00",
  },
  {
    id: 5,
    quoteId: 5,
    authorNickname: "여울",
    authorMemberId: 4,
    demoMinutesAgo: 23,
    authorIntroduction: "주말에는 책을 읽고 기록해요.",
    authorProfileImage: MOCK_PROFILE_IMAGE,
    content: "잘 쉬는 마음이 오래 걷는다",
    taggedNicknames: [],
    taggedMembers: [],
    isLiked: false,
    isBookmarked: false,
    isFriendQuote: true,
    timeAgo: "30분 전",
    createDate: "2025-11-03T19:02:00",
  },
];
