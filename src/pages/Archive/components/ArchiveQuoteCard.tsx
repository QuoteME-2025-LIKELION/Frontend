import { forwardRef } from "react";

import bookmarkFilledIcon from "@/assets/icons/archive/bookmark-filled.svg";
import bookmarkOutlineIcon from "@/assets/icons/archive/bookmark-outline.svg";
import shareIcon from "@/assets/icons/archive/share.svg";
import userIcon from "@/assets/icons/archive/user.svg";
import type { ArchiveFeed } from "@/types/archiveFeed.type";

import * as S from "./ArchiveQuoteCard.styles";

type ArchiveQuoteCardProps = {
  feed: ArchiveFeed;
  showOriginalContent?: boolean;
  onClick?: () => void;
  onBookmark?: () => void;
  isBookmarked?: boolean;
  isBookmarkDisabled?: boolean;
  onShare?: () => void;
};

// 아카이브 명언과 해당 카드의 날짜 이동·공유·북마크 동작을 표시한다.
const ArchiveQuoteCard = forwardRef<HTMLDivElement, ArchiveQuoteCardProps>(
  (
    {
      feed,
      showOriginalContent = false,
      onClick,
      onBookmark,
      onShare,
      isBookmarked = feed.isBookmarked,
      isBookmarkDisabled = false,
    },
    ref
  ) => {
    const authorName = feed.authorName ?? feed.authorNickname ?? "닉네임";
    const birthYear =
      Number.isInteger(feed.authorBirthYear) &&
      feed.authorBirthYear > 0 &&
      feed.authorBirthYear <= new Date().getFullYear()
        ? feed.authorBirthYear
        : null;
    const taggedNames = feed.taggedMemberNames ?? feed.taggedMembers ?? [];

    return (
      <S.Container ref={ref}>
        <S.OpenButton type="button" disabled={!onClick} onClick={onClick}>
          <S.Author>
            {authorName}
            {birthYear !== null && ` (${birthYear}~)`}
          </S.Author>
          <S.QuoteBox>
            <S.QuoteMark aria-hidden="true">“</S.QuoteMark>
            <S.Content>{feed.content}</S.Content>
            <S.QuoteMark aria-hidden="true">”</S.QuoteMark>
          </S.QuoteBox>
          {showOriginalContent && feed.originalContent && (
            <S.OriginalContent>{feed.originalContent}</S.OriginalContent>
          )}
        </S.OpenButton>
        <S.ActionRow>
          <S.TagBox>
            <img src={userIcon} alt="" width={16} height={16} />
            <S.TagText>
              {taggedNames.map((name) => (
                <span key={name}>{name}</span>
              ))}
              {taggedNames.length > 0 && <span>+</span>}
            </S.TagText>
          </S.TagBox>
          <S.IconBox>
            <S.IconButton
              type="button"
              aria-label={isBookmarked ? "북마크 취소" : "북마크"}
              aria-pressed={isBookmarked}
              disabled={isBookmarkDisabled || !onBookmark}
              onClick={(event) => {
                event.stopPropagation();
                onBookmark?.();
              }}
            >
              <img
                src={isBookmarked ? bookmarkFilledIcon : bookmarkOutlineIcon}
                alt=""
              />
            </S.IconButton>
            <S.IconButton
              type="button"
              aria-label="공유하기"
              disabled={!onShare}
              onClick={(event) => {
                event.stopPropagation();
                onShare?.();
              }}
            >
              <img src={shareIcon} alt="" />
            </S.IconButton>
          </S.IconBox>
        </S.ActionRow>
      </S.Container>
    );
  }
);

ArchiveQuoteCard.displayName = "ArchiveQuoteCard";

export default ArchiveQuoteCard;
