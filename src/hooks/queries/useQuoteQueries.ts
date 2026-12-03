import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  quoteApi,
  type CreateQuoteRequest,
  type QuoteTagRequest,
  type UpdateQuoteTagsRequest,
} from "@/api/quoteApi";
import { saveQuoteTags } from "@/hooks/queries/saveQuoteTags";
import { normalizeAiUsage } from "@/utils/quote/aiUsage";

export const quoteQueryKeys = {
  all: ["quotes"] as const,
  byDate: (date: string, groupId?: number | string) =>
    [...quoteQueryKeys.all, "by-date", date, groupId ?? "all"] as const,
  feed: (
    date: string,
    page: number,
    groupId?: number | string,
    size?: number
  ) =>
    [
      ...quoteQueryKeys.all,
      "feed",
      date,
      page,
      groupId ?? "all",
      size ?? "default",
    ] as const,
  summary: (content: string) =>
    [...quoteQueryKeys.all, "summary", content] as const,
  aiUsage: () => [...quoteQueryKeys.all, "ai-usage"] as const,
  myTagRequest: (quoteId: number) =>
    [...quoteQueryKeys.all, "tag-request", quoteId, "my"] as const,
  tagRequests: (quoteId: number) =>
    [...quoteQueryKeys.all, "tag-requests", quoteId] as const,
};

/**
 * 특정 날짜의 명언 목록 조회
 */
export function useQuotesByDateQuery(
  date: string | undefined,
  groupId?: number | string
) {
  return useQuery({
    queryKey: quoteQueryKeys.byDate(date ?? "", groupId),
    queryFn: async () => {
      const res = await quoteApi.getQuotesByDate(date!, groupId);
      return res.data;
    },
    enabled: date !== undefined,
  });
}

/**
 * 입력한 문장을 기반으로 추천 명언 문장 생성
 */
export function useQuoteSummaryQuery(content: string, canGenerate = true) {
  return useQuery({
    queryKey: quoteQueryKeys.summary(content),
    queryFn: async () => {
      const res = await quoteApi.summarizeQuote({ content });
      return res.data;
    },
    enabled: Boolean(content) && canGenerate,
    // 생성 POST의 재실행은 명시적인 다시 받기 조작으로 제한한다.
    staleTime: Infinity,
    retry: false,
  });
}

/**
 * 페이지네이션 피드 명언 목록 조회
 */
export function useQuotesFeedQuery(
  date: string | undefined,
  page = 0,
  groupId?: number | string,
  size?: number
) {
  return useQuery({
    queryKey: quoteQueryKeys.feed(date ?? "", page, groupId, size),
    queryFn: async () => {
      const res = await quoteApi.getQuotesFeed(date!, page, groupId, size);
      return res.data.data;
    },
    enabled: date !== undefined,
  });
}

/**
 * AI 추천 명언 사용량 조회
 */
export function useAiUsageQuery() {
  return useQuery({
    queryKey: quoteQueryKeys.aiUsage(),
    queryFn: async () => {
      const res = await quoteApi.getAiUsage();
      return normalizeAiUsage(res.data);
    },
  });
}

/**
 * 명언 생성 후 명언 조회 캐시 갱신
 */
export function useCreateQuoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateQuoteRequest) => quoteApi.createQuote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["archives"] });
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.aiUsage() });
    },
  });
}

/**
 * 명언 태그 수정 후 명언 조회 캐시 갱신
 */
export function useUpdateQuoteTagsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quoteId,
      payload,
    }: {
      quoteId: number;
      payload: UpdateQuoteTagsRequest;
    }) => quoteApi.updateTags(quoteId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all });
    },
  });
}

/**
 * 태그 요청 후 명언 조회 캐시 갱신
 */
export function useRequestQuoteTagMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (quoteId: number) => quoteApi.requestTag(quoteId),
    onSuccess: (_, quoteId) => {
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: quoteQueryKeys.myTagRequest(quoteId),
      });
    },
  });
}

/**
 * 내 태그 요청 상태 조회
 */
export function useMyQuoteTagRequestQuery(quoteId: number | undefined) {
  return useQuery({
    queryKey: quoteQueryKeys.myTagRequest(quoteId ?? 0),
    queryFn: async () => {
      const res = await quoteApi.getMyTagRequest(quoteId!);
      return res.data;
    },
    enabled: quoteId !== undefined,
  });
}

/**
 * 명언의 태그 요청 목록 조회
 */
export function useQuoteTagRequestsQuery(quoteId: number | undefined) {
  return useQuery({
    queryKey: quoteQueryKeys.tagRequests(quoteId ?? 0),
    queryFn: async () => {
      const res = await quoteApi.getTagRequests(quoteId!);
      return res.data;
    },
    enabled: quoteId !== undefined,
  });
}

/**
 * 명언 좋아요 후 명언 조회 캐시 갱신
 */
export function useLikeQuoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (quoteId: number) => quoteApi.likeQuote(quoteId),
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["archives"] }),
      ]);
    },
  });
}

/**
 * 명언 좋아요 취소 후 명언 조회 캐시 갱신
 */
export function useUnlikeQuoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (quoteId: number) => quoteApi.unlikeQuote(quoteId),
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["archives"] }),
      ]);
    },
  });
}

/**
 * 명언 북마크 후 명언/아카이브 캐시 갱신
 */
export function useBookmarkQuoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (quoteId: number) => quoteApi.bookmarkQuote(quoteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["archives"] });
    },
  });
}

/**
 * 명언 북마크 취소 후 명언/아카이브 캐시 갱신
 */
export function useUnbookmarkQuoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (quoteId: number) => quoteApi.unbookmarkQuote(quoteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["archives"] });
    },
  });
}

/** 체크한 태그를 저장하고 선택하지 않은 요청은 대기로 남긴다. */
export function useSaveQuoteTagsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ quoteId, selectedIds, requests }: {
      quoteId: number; selectedIds: number[]; requests: QuoteTagRequest[];
    }) => saveQuoteTags(
      selectedIds, requests,
      (requestId) => quoteApi.acceptTagRequest(requestId),
      (taggedMemberIds) => quoteApi.updateTags(quoteId, { taggedMemberIds })
    ),
    // 여러 요청은 하나의 트랜잭션이 아니므로 부분 실패 시에도 서버 상태를 다시 조회한다.
    onSettled: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: quoteQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: ["archives"] }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    ]),
  });
}
