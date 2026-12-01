import type { ArchiveFeed } from "@/types/archiveFeed.type";
import type { MyQuote } from "@/types/feed.type";

// 내 명언을 날짜 피드에서 우선 찾고 필요하면 같은 명언 ID로 아카이브를 조회한다.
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
