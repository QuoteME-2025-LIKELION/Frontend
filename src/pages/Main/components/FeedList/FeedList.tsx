import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, UIEvent } from "react";

import type { QuoteFeedItem, UnwrittenMember } from "@/api/quoteApi";
import funnelIcon from "@/assets/icons/quote-feed/funnel.svg";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import QuoteFeed from "@/components/QuoteFeed/QuoteFeed";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { usePokeFriendMutation } from "@/hooks/queries/useFriendQueries";
import {
  useBookmarkQuoteMutation,
  useMyQuoteTagRequestQuery,
  useRequestQuoteTagMutation,
  useUnbookmarkQuoteMutation,
} from "@/hooks/queries/useQuoteQueries";
import { useQuoteImageDownload } from "@/hooks/share/useQuoteImageDownload";
import ReportDialog from "@/pages/Main/components/ReportDialog/ReportDialog";
import useAuthStore from "@/stores/useAuthStore";
import { isModerationPreview, useModerationPreviewStore } from "@/stores/useModerationPreviewStore";
import type { Group } from "@/types/group.type";
import { type ModerationTarget } from "@/types/moderation.type";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";

import * as S from "./FeedList.styles";

interface QuotesItem extends QuoteFeedItem {
  createDate?: string;
  memberId?: number;
  isSilenced: boolean;
  quoteId?: number;
}

type FeedListProps = {
  date?: string;
  otherQuotes: QuoteFeedItem[];
  unwrittenMembers: UnwrittenMember[];
  groups: Group[] | [];
  isGroupsReady: boolean;
  selectedGroupId: number | null;
  myMemberId?: number;
  onSelectGroup: (groupId: number | null) => void;
  onShare: (shareProcess: () => Promise<void>) => void;
  isLoading: boolean;
  isFeedError?: boolean;
  emptyMessage?: string | null;
};

// 홈에서 다른 사람의 명언을 보여주고 그룹 선택과 카드 동작을 관리한다.
export default function FeedList({
  date,
  otherQuotes,
  unwrittenMembers,
  groups,
  isGroupsReady,
  selectedGroupId,
  myMemberId,
  onSelectGroup,
  onShare,
  isLoading,
  isFeedError = false,
  emptyMessage,
}: FeedListProps) {
  const displayDate = date ? date : formatDateToYYYYMMDD(new Date());
  const isNoFriendsMessage =
    emptyMessage === "친구를 추가하면 매일 피드에서 명언을 확인할 수 있어요";
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterBoxRef = useRef<HTMLDivElement | null>(null);
  const downloadQuoteImage = useQuoteImageDownload();
  const [bookmarkOverrides, setBookmarkOverrides] = useState<
    Record<number, boolean>
  >({});
  const [pendingBookmarkIds, setPendingBookmarkIds] = useState<
    Record<number, boolean>
  >({});
  const { mutateAsync: requestQuoteTag, isPending: isTagRequestPending } =
    useRequestQuoteTagMutation();
  const tagRequestInFlight = useRef(false);
  const { mutateAsync: bookmarkQuote } = useBookmarkQuoteMutation();
  const { mutateAsync: unbookmarkQuote } = useUnbookmarkQuoteMutation();
  const { mutateAsync: pokeFriend } = usePokeFriendMutation();

  const [toastMessage, setToastMessage] = useState("");
  const [moderation, setModeration] = useState<{
    kind: "report" | "block";
    target: ModerationTarget;
  } | null>(null);
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const blockPreview = useModerationPreviewStore((state) => state.block);
  const [tagRequestQuoteId, setTagRequestQuoteId] = useState<number | null>(
    null
  );
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const selectedGroup = groups.find((group) => group.id === selectedGroupId);
  const quotes = useMemo<QuotesItem[]>(
    () => [
      ...otherQuotes.map((quote) => ({
        ...quote,
        quoteId: quote.id,
        isSilenced: false,
        taggedNicknames: quote.taggedNicknames ?? [],
        isBookmarked:
          bookmarkOverrides[quote.id] ?? Boolean(quote.isBookmarked),
      })),
      ...unwrittenMembers
        .filter((member) => member.memberId !== myMemberId)
        .map((member) => ({
          id: member.memberId,
          memberId: member.memberId,
          authorNickname: member.nickname,
          authorProfileImage: member.profileImage ?? undefined,
          content: "",
          taggedNicknames: [],
          isSilenced: true,
          isBookmarked: false,
        })),
    ],
    [bookmarkOverrides, otherQuotes, unwrittenMembers, myMemberId]
  );

  const canCreateGroup = isGroupsReady && groups.length === 0;
  const canAddFriend =
    !isLoading &&
    !isFeedError &&
    selectedGroupId === null &&
    isNoFriendsMessage &&
    quotes.length === 0;

  const tagRequestQuote = quotes.find(
    (quote) => quote.quoteId === tagRequestQuoteId
  );

  const openTagRequestConfirm = (quoteId: number) => {
    setTagRequestQuoteId(quoteId);
  };

  const closeTagRequestConfirm = () => {
    if (tagRequestInFlight.current) return;
    setTagRequestQuoteId(null);
  };

  const handleRequest = async () => {
    if (tagRequestQuoteId === null || tagRequestInFlight.current) {
      return;
    }

    tagRequestInFlight.current = true;
    try {
      await requestQuoteTag(tagRequestQuoteId);
      setToastMessage("태그가 요청되었습니다.");
    } catch (err) {
      console.error("태그 요청 실패:", err);
      const status = axios.isAxiosError(err) ? err.response?.status : null;
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : "";

      if (status === 409 || String(message).includes("이미")) {
        setToastMessage("이미 태그를 요청했습니다.");
      } else {
        setToastMessage("태그 요청에 실패했습니다.");
      }
    } finally {
      tagRequestInFlight.current = false;
      closeTagRequestConfirm();
    }
  };

  const handleBookmark = async (quoteId: number, isBookmarked: boolean) => {
    if (pendingBookmarkIds[quoteId]) {
      return;
    }

    setPendingBookmarkIds((prev) => ({ ...prev, [quoteId]: true }));
    setBookmarkOverrides((prev) => ({ ...prev, [quoteId]: !isBookmarked }));

    try {
      if (isBookmarked) {
        await unbookmarkQuote(quoteId);
        setBookmarkOverrides((prev) => {
          const next = { ...prev };
          delete next[quoteId];
          return next;
        });
        setToastMessage("북마크를 해제했어요.");
      } else {
        await bookmarkQuote(quoteId);
        setBookmarkOverrides((prev) => {
          const next = { ...prev };
          delete next[quoteId];
          return next;
        });
        setToastMessage("북마크에 추가했어요.");
      }
    } catch (err) {
      setBookmarkOverrides((prev) => ({ ...prev, [quoteId]: isBookmarked }));
      console.error("북마크 처리 실패:", err);
      setToastMessage("북마크 처리에 실패했습니다.");
    } finally {
      setPendingBookmarkIds((prev) => {
        const next = { ...prev };
        delete next[quoteId];
        return next;
      });
    }
  };

  const handleShare = (authorNickname: string, index: number) => {
    const quote = quotes[index];
    if (!quote || quote.isSilenced) return;
    onShare(() =>
      downloadQuoteImage(
        {
          date: displayDate,
          content: quote.content,
          authorName: authorNickname,
          authorBirthYear: quote.authorBirthYear,
          taggedNames:
            quote.tags?.map((tag) => tag.nickname) ?? quote.taggedNicknames,
        },
        `QuoteMe-${displayDate}-${authorNickname}.png`
      )
    );
  };

  const handlePoke = async (friendId: number) => {
    try {
      await pokeFriend(friendId);
      setToastMessage("콕 찔렀습니다.");
    } catch (err) {
      console.error("콕 찌르기 실패:", err);
      setToastMessage("콕 찌르기에 실패했습니다.");
    }
  };

  useEffect(() => {
    if (!isFilterOpen) {
      return;
    }

    const handleOutsidePointerDown = (event: MouseEvent | TouchEvent) => {
      if (filterBoxRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsFilterOpen(false);
    };

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("touchstart", handleOutsidePointerDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
      document.removeEventListener("touchstart", handleOutsidePointerDown);
    };
  }, [isFilterOpen]);

  return (
    <ScrollableFeed>
      <ToastModal
        isVisible={Boolean(toastMessage)}
        text={toastMessage}
        errorMessage={isFeedError ? "명언을 불러오지 못했어요." : ""}
        onClose={() => setToastMessage("")}
      />
      {tagRequestQuoteId !== null && (
        <ConfirmModal
          variant="card"
          question=""
          lines={[
            `${tagRequestQuote?.authorNickname ?? "친구"}님의 명언에`,
            "태그를 요청할까요?",
          ]}
          cancelText="취소"
          confirmText={isTagRequestPending ? "요청 중…" : "요청하기"}
          busy={isTagRequestPending}
          keepOpenOnConfirm
          confirmColor="primary"
          onClose={closeTagRequestConfirm}
          onConfirm={handleRequest}
        />
      )}
      {moderation?.kind === "report" && (
        <ReportDialog
          authorName={moderation.target.nickname}
          isAiGenerated={moderation.target.isAiGenerated === true}
          onClose={() => setModeration(null)}
          onSubmit={() => {
            setModeration(null);
            setToastMessage(
              isModerationPreview
                ? "신고가 접수됐어요"
                : "신고 기능을 준비 중이에요."
            );
          }}
        />
      )}
      {moderation?.kind === "block" && (
        <ConfirmModal
          question={`${moderation.target.nickname}님을\n차단하시겠어요?`}
          description={"차단하면 친구 관계가 해제되며,\n차단 목록은 계정 관리에서 확인할 수 있습니다"}
          cancelText="돌아가기"
          confirmText="차단"
          confirmColor="danger"
          onClose={() => setModeration(null)}
          onConfirm={() => {
            const blocked = blockPreview(sessionVersion, moderation.target);
            setModeration(null);
            setToastMessage(
              blocked ? "차단했어요." : "차단 기능을 준비 중이에요."
            );
          }}
        />
      )}
      <S.FilterBox
        ref={filterBoxRef}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !isFilterOpen) return;
          event.preventDefault();
          event.stopPropagation();
          setIsFilterOpen(false);
          filterButtonRef.current?.focus({ preventScroll: true });
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFilterOpen(false);
          }
        }}
      >
        <S.FilterButton
          ref={filterButtonRef}
          type="button"
          aria-expanded={isFilterOpen}
          onClick={() => setIsFilterOpen((prev) => !prev)}
        >
          <img src={funnelIcon} alt="" />
          {selectedGroup?.name ?? "전체보기"}
        </S.FilterButton>
        {isFilterOpen && (
          <S.FilterMenu>
            <S.FilterOption
              type="button"
              aria-pressed={selectedGroupId === null}
              $active={selectedGroupId === null}
              onClick={() => {
                onSelectGroup(null);
                setIsFilterOpen(false);
                filterButtonRef.current?.focus({ preventScroll: true });
              }}
            >
              전체보기
            </S.FilterOption>
            {groups.map((group) => (
              <S.FilterOption
                key={group.id}
                type="button"
                aria-pressed={selectedGroupId === group.id}
                $active={selectedGroupId === group.id}
                onClick={() => {
                  onSelectGroup(group.id);
                  setIsFilterOpen(false);
                  filterButtonRef.current?.focus({ preventScroll: true });
                }}
              >
                {group.name ?? "그룹"}
              </S.FilterOption>
            ))}
            {canCreateGroup && (
              <S.FilterCreateLink to="/create-group" state={{ backToPrevious: true }}>
                그룹 만들기
              </S.FilterCreateLink>
            )}
          </S.FilterMenu>
        )}
      </S.FilterBox>
      {isLoading && !isFeedError ? (
        <S.NoFeedbox>
          <Spinner inline tone="primary" label="피드를 불러오는 중이에요" />
        </S.NoFeedbox>
      ) : isFeedError ? null : quotes.length > 0 ? (
        quotes.map((quote, index) => (
          <FeedListItem
            key={
              quote.isSilenced
                ? `member-${quote.memberId}`
                : `quote-${quote.id}`
            }
            quote={quote}
            index={index}
            isBookmarkPending={Boolean(pendingBookmarkIds[quote.id])}
            onBookmark={handleBookmark}
            onShare={handleShare}
            onRequest={openTagRequestConfirm}
            onTagRequestInfo={setToastMessage}
            onPoke={handlePoke}
            myMemberId={myMemberId}
            onModerate={(kind, target) => setModeration({ kind, target })}
          />
        ))
      ) : (
        <S.NoFeedbox>
          <S.NoFeedText>
            {isNoFriendsMessage ? (
              <>
                친구를 추가하면 매일 피드에서
                <br />
                명언을 확인할 수 있어요
              </>
            ) : (
              emptyMessage ||
              (selectedGroupId === null
                ? "아직 함께 볼 친구 피드가 없어요."
                : "아직 함께 볼 그룹 멤버가 없어요.")
            )}
          </S.NoFeedText>
          {canAddFriend && (
            <S.EmptyActionLink to="/friend-group/add" state={{ backToPrevious: true }}>
              친구 추가
            </S.EmptyActionLink>
          )}
          {!isNoFriendsMessage && (
            <S.NoFeedSubText>
              {selectedGroupId === null
                ? "친구를 추가하면 서로의 명언을 이곳에서 볼 수 있어요."
                : "다른 멤버가 참여하면 서로의 명언을 이곳에서 볼 수 있어요."}
            </S.NoFeedSubText>
          )}
        </S.NoFeedbox>
      )}
    </ScrollableFeed>
  );
}

// 네이티브 목록 스크롤 위에 움직일 때만 위치 표시를 띄운다.
function ScrollableFeed({ children }: { children: ReactNode }) {
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (hideTimer.current !== null) clearTimeout(hideTimer.current);
    },
    []
  );

  // 현재 스크롤 범위에 맞춰 표시 높이와 위치를 계산하고 마지막 이동 뒤 표시를 숨긴다.
  const showScrollIndicator = (event: UIEvent<HTMLDivElement>) => {
    const { clientHeight, scrollHeight, scrollTop } = event.currentTarget;
    const indicator = indicatorRef.current;
    const scrollRange = scrollHeight - clientHeight;
    if (!indicator || scrollRange <= 0) return;

    const trackHeight = Math.max(0, clientHeight - 8);
    const thumbHeight = Math.min(
      trackHeight,
      Math.max(24, (trackHeight * clientHeight) / scrollHeight)
    );
    const progress = Math.max(0, Math.min(1, scrollTop / scrollRange));
    indicator.style.height = `${thumbHeight}px`;
    indicator.style.transform = `translateY(${progress * (trackHeight - thumbHeight)}px)`;
    indicator.dataset.visible = "";

    if (hideTimer.current !== null) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      delete indicator.dataset.visible;
      hideTimer.current = null;
    }, 500);
  };

  return (
    <S.FeedViewport>
      <S.FeedList onScroll={showScrollIndicator}>{children}</S.FeedList>
      <S.ScrollIndicator ref={indicatorRef} aria-hidden="true" />
    </S.FeedViewport>
  );
}

interface FeedListItemProps {
  quote: QuotesItem;
  index: number;
  isBookmarkPending: boolean;
  onBookmark: (quoteId: number, isBookmarked: boolean) => void;
  onShare: (authorNickname: string, index: number) => void;
  onRequest: (quoteId: number) => void;
  onTagRequestInfo: (message: string) => void;
  onPoke: (friendId: number) => void;
  myMemberId?: number;
  onModerate: (kind: "report" | "block", target: ModerationTarget) => void;
}

// 명언 상태에 맞는 카드 동작과 내 태그 요청 상태를 연결한다.
function FeedListItem({
  quote,
  index,
  isBookmarkPending,
  onBookmark,
  onShare,
  onRequest,
  onTagRequestInfo,
  onPoke,
  myMemberId,
  onModerate,
}: FeedListItemProps) {
  const isAlreadyTagged =
    quote.myTagStatus === "TAGGED" ||
    Boolean(quote.tags?.some((tag) => tag.memberId === myMemberId));
  const canRequestTag =
    !quote.isSilenced && quote.quoteId !== undefined && !isAlreadyTagged;
  const shouldCheckTagRequest = canRequestTag && quote.quoteId !== undefined;
  const {
    data: tagRequest,
    isFetching: isTagRequestFetching,
    isError: isTagRequestError,
  } = useMyQuoteTagRequestQuery(
    shouldCheckTagRequest ? quote.quoteId : undefined
  );
  const isTagRequestLoading =
    shouldCheckTagRequest && (isTagRequestFetching || tagRequest === undefined);

  return (
    <QuoteFeed
      profileImageUrl={quote.authorProfileImage}
      authorName={quote.authorNickname}
      bio={quote.authorIntroduction}
      createDate={quote.createDate}
      content={quote.content}
      tag={quote.tags?.map((tag) => tag.nickname) ?? quote.taggedNicknames}
      isBookmarked={quote.isBookmarked}
      isBookmarkDisabled={quote.isSilenced || isBookmarkPending}
      isShareDisabled={quote.isSilenced}
      onBookmark={() => onBookmark(quote.id, Boolean(quote.isBookmarked))}
      onShare={
        !quote.isSilenced
          ? () => onShare(quote.authorNickname, index)
          : undefined
      }
      onRequest={() => {
        if (
          canRequestTag &&
          !isTagRequestLoading &&
          !isTagRequestError &&
          (tagRequest?.status === "NONE" ||
            tagRequest?.status === "REJECTED") &&
          quote.quoteId !== undefined
        ) {
          onRequest(quote.quoteId);
        }
      }}
      canRequestTag={canRequestTag}
      onTagRequestInfo={onTagRequestInfo}
      tagRequestStatus={
        tagRequest?.status ??
        (quote.myTagStatus === "REQUESTED" ? "PENDING" : "NONE")
      }
      isTagRequestLoading={isTagRequestLoading}
      isTagRequestError={isTagRequestError}
      onPoke={() => {
        if (quote.isSilenced && quote.memberId !== undefined) {
          onPoke(quote.memberId);
        }
      }}
      isInArchive={false}
      isSilenced={quote.isSilenced}
      timeAgo={quote.timeAgo}
      onReport={
        !quote.isSilenced
          ? () =>
              onModerate("report", {
                isAiGenerated: quote.isAiGenerated === true,
                quoteId: quote.id,
                nickname: quote.authorNickname,
                introduction: quote.authorIntroduction,
                profileImage: quote.authorProfileImage,
              })
          : undefined
      }
      onBlock={
        !quote.isSilenced
          ? () =>
              onModerate("block", {
                quoteId: quote.id,
                nickname: quote.authorNickname,
                introduction: quote.authorIntroduction,
                profileImage: quote.authorProfileImage,
              })
          : undefined
      }
    />
  );
}
