import api from "@/api/api";
import { isPortfolio } from "@/demo/mode";
import type { MyQuote, OtherQuote, QuoteTag, QuoteTagStatus } from "@/types/feed.type";

interface RsData<T> {
  resultCode: string;
  message: string;
  data: T;
  statusCode: number;
}

export interface UnwrittenMember {
  memberId: number;
  nickname: string;
  profileImage?: string | null;
  introduction?: string;
}

export interface GetQuotesResponse {
  myQuotes: MyQuote[];
  otherQuotes: OtherQuote[];
  unwrittenMembers: UnwrittenMember[];
}

export interface QuoteFeedItem {
  isAiGenerated?: boolean;
  id: number;
  authorNickname: string;
  authorIntroduction?: string;
  authorBirthYear?: string;
  authorProfileImage?: string;
  content: string;
  taggedNicknames?: string[];
  tags?: QuoteTag[];
  myTagStatus?: QuoteTagStatus;
  isLiked?: boolean;
  isBookmarked?: boolean;
  isFriendQuote?: boolean;
  timeAgo?: string;
}

export interface GetQuotesFeedResponse {
  items: QuoteFeedItem[];
  emptyMessage?: string | null;
  empty: boolean;
}

export interface CreateQuoteRequest {
  content: string;
  originalContent?: string | null;
  summary?: string | null;
  taggedMemberIds: number[];
  authorName?: string;
  authorBirthYear?: number | null;
}

export interface UpdateQuoteTagsRequest {
  taggedMemberIds: number[];
}

export interface SummarizeQuoteRequest {
  content: string;
}

export interface SummarizeQuoteResponse {
  summary: string;
  summaries?: string[];
}

export interface AiUsageResponse {
  enabled?: boolean;
  usedCount: number;
  remainingCount: number;
  limitPerDay: number;
}

export interface AiUsageApiResponse {
  enabled?: boolean;
  usedCount?: number;
  remainingCount?: number;
  limitPerDay?: number;
  used?: number;
  remaining?: number;
  limit?: number;
}

export type MyTagRequestStatus = "NONE" | "PENDING" | "ACCEPTED" | "REJECTED";

export interface MyTagRequestResponse {
  status: MyTagRequestStatus;
}

export interface QuoteTagRequest {
  requestId: number;
  requesterId: number;
  requesterName: string;
}

export interface BookmarkQuoteResponse {
  resultCode: string;
  message: string;
}

function createQuotePayload({
  content,
  originalContent,
  summary,
  taggedMemberIds,
}: CreateQuoteRequest) {
  return {
    content,
    originalContent,
    summary,
    taggedMemberIds,
  };
}

/**
 * 명언 관련 API 함수 분리
 */
export const quoteApi = {
  getQuotesByDate: (date: string, groupId?: number | string) =>
    api.get<GetQuotesResponse>("/api/quotes", { params: { date, groupId } }),
  getQuotesFeed: (
    date: string,
    page: number,
    groupId?: number | string,
    size?: number
  ) =>
    api.get<RsData<GetQuotesFeedResponse>>("/api/quotes/feed", {
      params: { date, groupId, page, size },
    }),
  createQuote: (payload: CreateQuoteRequest) =>
    api.post("/api/quotes", createQuotePayload(payload)),
  updateTags: (quoteId: number, payload: UpdateQuoteTagsRequest) =>
    api.patch(`/api/quotes/${quoteId}/tags`, payload),
  requestTag: (quoteId: number) =>
    api.post(`/api/quotes/${quoteId}/tag-request`),
  getMyTagRequest: (quoteId: number) =>
    api.get<MyTagRequestResponse>(`/api/quotes/${quoteId}/my-tag-request`),
  acceptTagRequest: (requestId: number) =>
    api.post(`/api/quotes/requests/${requestId}/accept`),
  getTagRequests: (quoteId: number) =>
    api.get<QuoteTagRequest[]>(`/api/quotes/${quoteId}/requests`),
  likeQuote: (quoteId: number) => api.post(`/api/quotes/${quoteId}/like`),
  unlikeQuote: (quoteId: number) => api.delete(`/api/quotes/${quoteId}/like`),
  bookmarkQuote: (quoteId: number) =>
    api.post<BookmarkQuoteResponse>(`/api/quotes/${quoteId}/bookmark`),
  unbookmarkQuote: (quoteId: number) =>
    api.delete(`/api/quotes/${quoteId}/bookmark`),
  summarizeQuote: (payload: SummarizeQuoteRequest) =>
    api.post<SummarizeQuoteResponse>(
      isPortfolio ? "/api/recommend" : "/api/quotes/summarize",
      payload,
      isPortfolio ? { timeout: 25_000 } : undefined
    ),
  getAiUsage: () =>
    api.get<AiUsageApiResponse>(
      isPortfolio ? "/api/recommend" : "/api/quotes/ai-usage",
      isPortfolio ? { timeout: 8_000 } : undefined
    ),
};
