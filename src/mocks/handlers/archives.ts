import { http, HttpResponse } from "msw";

import {
  mockArchives,
  mockOwnArchives,
  mockLikedArchives,
  mockBookmarkedArchives,
} from "@/data/mock/archives";
import { isPortfolio } from "@/demo/mode";
import { getDemoQuoteViews, getDemoSampleQuoteViews } from "@/demo/quoteViews";

import { mockArchiveBookmarkIds } from "../state";

export const archivesHandlers = [
  // ==========================================
  // 8. 아카이브 (Archive)
  // ==========================================
  http.get("/api/archives", ({ request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get("date");
    if (isPortfolio) return HttpResponse.json(getDemoQuoteViews(date));
    const archives = mockArchives;
    return HttpResponse.json(
      date
        ? archives.filter((archive) => archive.createDate.startsWith(date))
        : archives
    );
  }),
  http.get("/api/archives/me", () => {
    return HttpResponse.json(
      isPortfolio ? getDemoQuoteViews() : mockOwnArchives
    );
  }),
  http.get("/api/archives/likes", () => {
    return HttpResponse.json(
      isPortfolio
        ? getDemoSampleQuoteViews(new Date())
            .filter((quote) =>
              mockLikedArchives.some((liked) => liked.quoteId === quote.id)
            )
            .map((quote) => ({ ...quote, isLiked: true }))
        : mockLikedArchives
    );
  }),
  http.get("/api/archives/bookmarks", ({ request }) => {
    const month = new URL(request.url).searchParams.get("month");
    if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return HttpResponse.json(
        { message: "월 형식을 확인해 주세요." },
        { status: 400 }
      );
    }
    if (isPortfolio) {
      const bookmarks = [
        ...getDemoQuoteViews(),
        ...getDemoSampleQuoteViews(new Date()),
      ];
      return HttpResponse.json(
        bookmarks.filter(
          (quote) =>
            quote.isBookmarked && (!month || quote.createDate.startsWith(month))
        )
      );
    }
    return HttpResponse.json(
      mockBookmarkedArchives.filter(
        (quote) =>
          mockArchiveBookmarkIds.has(quote.id) &&
          (!month || quote.createDate.startsWith(month))
      )
    );
  }),
];
