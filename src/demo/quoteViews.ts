import { mockFeedQuotes } from "@/data/mock/quotes";
import { getMockMember, getMockQuoteView } from "@/mocks/state";
import { formatTimeAgo } from "@/utils/date/formatTimeAgo";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";

import {
  getDemoProfile,
  getDemoQuotes,
  getDemoSampleBookmarks,
  type DemoQuote,
} from "./storage";

function localTimestamp(date: Date) {
  return `${formatDateToYYYYMMDD(date)}T${date.toTimeString().slice(0, 8)}`;
}

export function getDemoSampleQuoteViews(now: Date) {
  const midnight = new Date(now);
  midnight.setHours(0, 0, 0, 0);
  const bookmarks = getDemoSampleBookmarks();
  return mockFeedQuotes
    .map((quote) => {
      const timestamp = new Date(
        Math.max(
          midnight.getTime(),
          now.getTime() - quote.demoMinutesAgo * 60_000
        )
      );
      return {
        ...getMockQuoteView(quote),
        createDate: localTimestamp(timestamp),
        timeAgo: formatTimeAgo(timestamp),
        authorName: quote.authorNickname,
        taggedMemberNames: quote.taggedNicknames,
        isBookmarked: bookmarks.has(quote.id),
      };
    })
    .sort((a, b) => a.demoMinutesAgo - b.demoMinutesAgo);
}

export function demoQuoteView(quote: DemoQuote) {
  const profile = getDemoProfile();
  const author = profile?.nickname ?? "사용자";
  const tags = quote.taggedMemberIds.flatMap((id) => {
    const member = getMockMember(id);
    return member
      ? [
          {
            memberId: member.id,
            nickname: member.nickname,
            profileImage: member.profileImage,
          },
        ]
      : [];
  });
  const taggedNames = tags.map((tag) => tag.nickname);
  const createDate = localTimestamp(new Date(quote.createDate));

  return {
    ...quote,
    quoteId: quote.id,
    authorName: author,
    authorNickname: author,
    authorBirthYear: profile?.birthYear ?? null,
    birthYear: profile?.birthYear?.toString() ?? "",
    groupName: "",
    createDate,
    createdAt: createDate,
    originalContent: quote.originalContent ?? undefined,
    taggedMemberNames: taggedNames,
    taggedNicknames: taggedNames,
    taggedMembers: taggedNames,
    tags,
    isAiGenerated: Boolean(quote.summary),
    isBookmarked: Boolean(quote.isBookmarked),
    isLiked: false,
  };
}

export function getDemoQuoteViews(date?: string | null) {
  return getDemoQuotes()
    .filter(
      (quote) =>
        !date || formatDateToYYYYMMDD(new Date(quote.createDate)) === date
    )
    .map(demoQuoteView);
}
