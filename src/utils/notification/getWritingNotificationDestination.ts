import type { MyQuote } from "@/types/feed.type";

// 작성 알림을 연 시점의 명언 유무로 작성 화면과 태그 수정 화면을 결정한다.
export function getWritingNotificationDestination(
  quotes: MyQuote[],
  today: string
) {
  if (!Array.isArray(quotes)) throw new Error("Invalid myQuotes response");

  const writtenQuote = quotes.find(
    (quote) =>
      typeof quote.content === "string" && quote.content.trim().length > 0
  );

  return writtenQuote
    ? {
        path: "/fix",
        state: {
          returnTo: "/notification",
          date: today,
          quoteId: writtenQuote.id,
        },
      }
    : { path: "/write", state: { returnTo: "/notification" } };
}
