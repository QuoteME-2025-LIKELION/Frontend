import type { ArchiveFeed } from "@/types/archiveFeed.type";
import type { MyQuote } from "@/types/feed.type";

// 날짜별 피드를 우선 사용하고, 아카이브에서는 같은 ID의 명언이나 대상 ID가 없을 때 본문이 있는 첫 명언을 선택한다.
export function resolveOwnQuote(
  dailyQuotes: MyQuote[] | undefined,
  archivedQuotes: ArchiveFeed[] | undefined,
  quoteId?: number
): MyQuote | null {
  const daily =
    quoteId === undefined
      ? dailyQuotes?.[0]
      : dailyQuotes?.find((quote) => quote.id === quoteId);
  if (daily?.content?.trim()) return daily;

  // 날짜별 아카이브에는 로그인한 회원이 작성한 명언만 반환된다.
  const targetId = quoteId ?? daily?.id;
  const archived = archivedQuotes?.find(
    (quote) =>
      (targetId === undefined || (quote.quoteId ?? quote.id) === targetId) &&
      quote.content?.trim()
  );
  if (!archived) return null;

  return {
    id: archived.quoteId ?? archived.id,
    content: archived.content,
    groupName: daily?.groupName ?? "",
    authorNickname: archived.authorName ?? archived.authorNickname ?? "사용자",
    birthYear: String(archived.authorBirthYear ?? daily?.birthYear ?? ""),
    createDate: archived.createDate,
    taggedNicknames:
      archived.taggedMemberNames ?? archived.taggedMembers ?? daily?.taggedNicknames,
    tags: archived.tags ?? daily?.tags,
    isBookmarked: archived.isBookmarked ?? daily?.isBookmarked,
  };
}
