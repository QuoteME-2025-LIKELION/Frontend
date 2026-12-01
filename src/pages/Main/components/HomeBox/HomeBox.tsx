import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { useNavigate } from "react-router-dom";

import bookmarkFilledIcon from "@/assets/icons/archive/bookmark-filled.svg";
import bookmarkOutlineIcon from "@/assets/icons/archive/bookmark-outline.svg";
import shareIcon from "@/assets/icons/archive/share.svg";
import userIcon from "@/assets/icons/archive/user.svg";
import {
  useBookmarkQuoteMutation,
  useUnbookmarkQuoteMutation,
} from "@/hooks/queries/useQuoteQueries";
import { useQuoteImageDownload } from "@/hooks/share/useQuoteImageDownload";
import type { MyQuote } from "@/types/feed.type";
import { formatCustomDate } from "@/utils/date/formatCustomDate";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";

import * as S from "./HomeBox.styles";

interface HomeBoxProps {
  date?: string;
  myQuote: MyQuote | null;
  onShare?: (shareProcess: () => Promise<void>) => void; // EditQuoteTags에서는 전달 X
  onEditTags?: () => void;
}

export default function HomeBox({ date, myQuote, onShare, onEditTags }: HomeBoxProps) {
  const navigate = useNavigate();
  const tagButtonRef = useRef<HTMLButtonElement>(null);
  const tagBoxRef = useRef<HTMLDivElement | null>(null);
  const downloadQuoteImage = useQuoteImageDownload();
  const [isTagMenuOpen, setIsTagMenuOpen] = useState(false);
  const [bookmarkOverrides, setBookmarkOverrides] = useState<
    Record<number, boolean>
  >({});
  const { mutateAsync: bookmarkQuote, isPending: isBookmarking } =
    useBookmarkQuoteMutation();
  const { mutateAsync: unbookmarkQuote, isPending: isUnbookmarking } =
    useUnbookmarkQuoteMutation();
  const displayDate = date ? date : formatDateToYYYYMMDD(new Date());
  const formattedDate = formatCustomDate(displayDate);
  const [month, day, weekday] = formattedDate.split(" ");

  const quoteContent = myQuote?.content ?? "";
  const hasFeed = !!myQuote && quoteContent.length > 0;
  const quoteId = myQuote?.id;
  const isBookmarkPending = isBookmarking || isUnbookmarking;
  const isBookmarked =
    quoteId !== undefined
      ? (bookmarkOverrides[quoteId] ?? Boolean(myQuote?.isBookmarked))
      : false;
  const tagMembers = myQuote?.tags?.map((tag) => ({
    key: String(tag.memberId), nickname: tag.nickname,
  })) ?? (myQuote?.taggedNicknames ?? []).map((nickname, index) => ({
    key: String(index), nickname,
  }));
  const taggedNicknames = tagMembers.map((tag) => tag.nickname);
  let line1: string, line2: string;

  // 내 피드 내용이 존재한다면 두 줄로 분리
  // 존재하지 않는다면 피드 작성하도록 유도
  if (hasFeed) {
    if (quoteContent.length <= 10) {
      [line1, line2] = [quoteContent, ""];
    } else {
      const middle = Math.floor(quoteContent.length / 2);
      const splitPoint = quoteContent.lastIndexOf(" ", middle);
      if (splitPoint !== -1) {
        line1 = quoteContent.substring(0, splitPoint);
        line2 = quoteContent.substring(splitPoint + 1);
      } else {
        line1 = quoteContent.substring(0, middle);
        line2 = quoteContent.substring(middle);
      }
    }
  } else {
    line1 = "오늘 있었던 일을 바탕으로";
    line2 = "나만의 명언을 남겨보세요.";
  }

  const handleShare = () => {
    const shareProcess = () =>
      downloadQuoteImage(
        {
          date: displayDate,
          content: quoteContent,
          authorName: myQuote?.authorNickname ?? "",
          authorBirthYear: myQuote?.birthYear,
          taggedNames: taggedNicknames,
        },
        `QuoteMe-${displayDate}-${myQuote?.authorNickname}.png`
      );

    onShare?.(shareProcess); // 부모의 executeShare 함수 실행
  };

  const handleBookmark = async (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (quoteId === undefined || isBookmarkPending) {
      return;
    }

    const nextBookmarked = !isBookmarked;
    setBookmarkOverrides((prev) => ({ ...prev, [quoteId]: nextBookmarked }));

    try {
      if (isBookmarked) {
        await unbookmarkQuote(quoteId);
      } else {
        await bookmarkQuote(quoteId);
      }
    } catch {
      setBookmarkOverrides((prev) => ({ ...prev, [quoteId]: isBookmarked }));
    }
  };

  const handleTagButtonClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setIsTagMenuOpen((prev) => !prev);
  };

  const handleTagEditClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setIsTagMenuOpen(false);
    onEditTags?.();
  };

  useEffect(() => {
    if (!isTagMenuOpen) {
      return;
    }

    const handleOutsidePointerDown = (event: MouseEvent | TouchEvent) => {
      if (tagBoxRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsTagMenuOpen(false);
    };

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("touchstart", handleOutsidePointerDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
      document.removeEventListener("touchstart", handleOutsidePointerDown);
    };
  }, [isTagMenuOpen]);

  return (
    <S.Container onClick={() => setIsTagMenuOpen(false)}>
      <S.DateBox>
        <S.Month>{month}</S.Month>
        <S.Weekday>{weekday}</S.Weekday>
      </S.DateBox>
      {/* 내 피드가 존재하지 않는다면 글 쓰기 페이지로 이동 */}
      {/* 내 피드가 존재한다면 태그 수정 페이지로 이동 */}
      <S.Wrapper
        type="button"
        disabled={hasFeed && !onEditTags}
        onClick={() => {
          if (hasFeed) {
            onEditTags?.();
            return;
          }

          navigate("/write");
        }}
      >
        <S.Day>{day}</S.Day>
        <S.QuoteArea>
          <S.Text hasFeed={hasFeed}>{line1}</S.Text>
          <S.Text hasFeed={hasFeed}>{line2 ? line2 : ""}</S.Text>
        </S.QuoteArea>
      </S.Wrapper>
      <S.Bottom>
        {hasFeed && (
          <S.TagBox
            ref={tagBoxRef}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !isTagMenuOpen) return;
              event.preventDefault();
              event.stopPropagation();
              setIsTagMenuOpen(false);
              tagButtonRef.current?.focus({ preventScroll: true });
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsTagMenuOpen(false);
              }
            }}
          >
            <S.TagButton
              ref={tagButtonRef}
              type="button"
              aria-label={`태그된 친구 ${taggedNicknames.length}명`}
              aria-expanded={isTagMenuOpen}
              onClick={handleTagButtonClick}
            >
              <img src={userIcon} alt="" />
              {taggedNicknames.length}
            </S.TagButton>
            {isTagMenuOpen && (
              <S.TagMenu>
                {tagMembers.map((tag) => (
                  <S.TagName key={tag.key}>{tag.nickname}</S.TagName>
                ))}
                {onEditTags && (
                  <S.TagEditButton type="button" onClick={handleTagEditClick}>
                    {taggedNicknames.length > 0 ? "수정하기" : "추가하기"}
                  </S.TagEditButton>
                )}
              </S.TagMenu>
            )}
          </S.TagBox>
        )}
        <S.AuthorBox>
          {hasFeed && (
            <>
              <S.AuthorDivider />
              <S.AuthorText>
                {myQuote.authorNickname}({myQuote.birthYear}~)
              </S.AuthorText>
            </>
          )}
        </S.AuthorBox>
        <S.BottomActions>
          <S.IconButton
            type="button"
            aria-label={isBookmarked ? "북마크 취소" : "북마크"}
            $hidden={!hasFeed}
            disabled={!hasFeed || quoteId === undefined || isBookmarkPending}
            onClick={handleBookmark}
          >
            <img
              src={isBookmarked ? bookmarkFilledIcon : bookmarkOutlineIcon}
              alt=""
            />
          </S.IconButton>
          <S.IconButton
            type="button"
            aria-label="공유하기"
            $hidden={!hasFeed}
            onClick={handleShare}
            disabled={!hasFeed}
          >
            <img src={shareIcon} alt="" />
          </S.IconButton>
        </S.BottomActions>
      </S.Bottom>
    </S.Container>
  );
}
