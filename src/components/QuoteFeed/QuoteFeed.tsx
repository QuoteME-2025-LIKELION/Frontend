import { forwardRef, type MouseEvent } from "react";

import type { MyTagRequestStatus } from "@/api/quoteApi";
import bookmarkFilledIcon from "@/assets/icons/quote-feed/bookmark-filled.svg";
import bookmarkOutlineIcon from "@/assets/icons/quote-feed/bookmark-outline.svg";
import nudgeOutlineIcon from "@/assets/icons/quote-feed/nudge-outline.svg";
import shareIcon from "@/assets/icons/quote-feed/share.svg";
import userActiveIcon from "@/assets/icons/quote-feed/user-active.svg";
import userDisabledIcon from "@/assets/icons/quote-feed/user-disabled.svg";
import UserActionsMenu from "@/components/UserActionsMenu/UserActionsMenu";
import theme from "@/styles/theme";
import { formatTimeAgo } from "@/utils/date/formatTimeAgo";

import * as S from "./QuoteFeed.styles";

interface QuoteFeedProps {
  profileImageUrl?: string;
  authorName: string;
  bio?: string;
  createDate?: string;
  content: string;
  tag?: string[];
  isSilenced?: boolean;
  isBookmarked?: boolean;
  isBookmarkDisabled?: boolean;
  isShareDisabled?: boolean;
  onBookmark?: () => void;
  onShare?: () => void;
  onRequest?: () => void;
  onTagRequestInfo?: (message: string) => void;
  canRequestTag?: boolean;
  tagRequestStatus?: MyTagRequestStatus;
  isTagRequestLoading?: boolean;
  isTagRequestError?: boolean;
  onPoke?: () => void;
  isInArchive?: boolean;
  onArchiveClick?: () => void;
  year?: number;
  timeAgo?: string;
  onReport?: () => void;
  onBlock?: () => void;
}

// 명언 카드와 사용 가능한 동작을 표시하며 상위 화면에서 카드 요소를 참조할 수 있게 한다.
const QuoteFeed = forwardRef<HTMLDivElement, QuoteFeedProps>(
  (
    {
      profileImageUrl,
      authorName,
      bio,
      createDate,
      content,
      tag,
      isSilenced = false,
      isBookmarked = false,
      isBookmarkDisabled = false,
      isShareDisabled = false,
      onBookmark = () => {},
      onShare = () => {},
      onRequest = () => {},
      onTagRequestInfo,
      canRequestTag = true,
      tagRequestStatus = "NONE",
      isTagRequestLoading = false,
      isTagRequestError = false,
      onPoke = () => {},
      isInArchive = false,
      onArchiveClick,
      year,
      timeAgo,
      onReport,
      onBlock,
    },
    ref
  ) => {
    // createDate를 헬퍼 함수로 변환
    const formattedTimeAgo = createDate
      ? formatTimeAgo(createDate)
      : timeAgo
        ? timeAgo
        : "";
    const isNotTagged = !tag || tag.length === 0 || isSilenced;
    const isTagRequestDisabled =
      !canRequestTag ||
      isTagRequestLoading ||
      isTagRequestError ||
      (tagRequestStatus !== "NONE" && tagRequestStatus !== "REJECTED");
    const tagRequestLabel = isTagRequestError
      ? "태그 요청 상태 확인 불가"
      : isTagRequestLoading
        ? "태그 요청 상태 확인 중"
        : {
            NONE: "태그 요청하기",
            PENDING: "태그 요청됨",
            ACCEPTED: "태그 재요청 불가",
            REJECTED: "태그 다시 요청하기",
          }[tagRequestStatus] ?? "태그 재요청 불가";
    const tagRequestMessage = isTagRequestError
      ? "태그 요청을 확인하지 못했어요."
      : isTagRequestLoading
        ? "태그 요청을 확인 중이에요."
        : {
            NONE: "태그를 요청할 수 있어요.",
            PENDING: "이미 태그를 요청했어요. 수락을 기다려 주세요.",
            ACCEPTED: "이미 수락된 태그 요청이에요.",
            REJECTED: "태그를 다시 요청할 수 있어요.",
          }[tagRequestStatus] ?? "이 명언에는 태그를 다시 요청할 수 없어요.";

    // 아카이브 페이지에 있을 땐 피드 클릭 가능
    const handleArchiveClick = isInArchive ? onArchiveClick : undefined;

    const handleActionClick = (
      event: MouseEvent<HTMLButtonElement>,
      originalHandler: () => void
    ) => {
      event.stopPropagation();
      if (isInArchive) return;
      originalHandler();
    };

    return (
      <S.Container
        $isInArchive={isInArchive}
        onClick={handleArchiveClick}
        ref={ref}
      >
        {!isInArchive && (
          <S.ProfileContainer>
            {profileImageUrl ? (
              <S.ProfileImg src={profileImageUrl} alt={`${authorName} 프로필 이미지`} />
            ) : (
              <S.DefaultProfileImg />
            )}
            <S.ProfileInfo>
              <S.Username $isInArchive={isInArchive}>{authorName}</S.Username>
              <S.Introduction>{bio}</S.Introduction>
            </S.ProfileInfo>
            <S.ProfileActions>
              <S.TimeAgo>{formattedTimeAgo}</S.TimeAgo>
              {onReport && onBlock && (
                <UserActionsMenu authorName={authorName} onReport={onReport} onBlock={onBlock} />
              )}
            </S.ProfileActions>
          </S.ProfileContainer>
        )}
        {isInArchive && (
          <S.ArchiveContainer>
            {authorName}({year}~)
          </S.ArchiveContainer>
        )}
        <S.TextContainer $isSilenced={isSilenced} $isInArchive={isInArchive}>
          <S.Quotation>“</S.Quotation>
          <S.Text>
            {isSilenced ? "때로는 침묵이 가장 큰 지혜다" : content}
          </S.Text>
          <S.Quotation>”</S.Quotation>
        </S.TextContainer>
        <S.TagContainer $isInArchive={isInArchive}>
          <S.TagBox>
            {isSilenced ? (
              <S.IconImg
                src={nudgeOutlineIcon}
                alt=""
                $isInArchive={isInArchive}
              />
            ) : (
              <S.IconImg
                src={isNotTagged ? userDisabledIcon : userActiveIcon}
                alt=""
                $isInArchive={isInArchive}
              />
            )}
            {/* 태그하고 올렸을 땐 태그 옆에 태그 추가 버튼  */}
            {/* 아무것도 안 올렸을 땐 콕 찌르기 */}
            {/* 태그 없이 올렸을 땐 태그 요청하기  */}
            {/* 아카이브 페이지면 콕 찌르기나 태그 요청하기 텍스트가 안 뜸 */}
            {!isNotTagged ? (
              <S.Tag>
                {tag.map((name, index) => (
                  <S.Name key={index} $isInArchive={isInArchive}>
                    {name}
                  </S.Name>
                ))}
                {canRequestTag && (
                  <S.PlusBtn
                    type="button"
                    aria-label={tagRequestLabel}
                    title={tagRequestLabel}
                    disabled={isTagRequestDisabled && !onTagRequestInfo}
                    onClick={(event) =>
                      handleActionClick(event, () => {
                        if (isTagRequestDisabled) {
                          onTagRequestInfo?.(tagRequestMessage);
                          return;
                        }
                        onRequest();
                      })
                    }
                    $isInArchive={isInArchive}
                  >
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      xmlns="http://www.w3.org/2000/svg"
                      width="8"
                      height="8"
                      viewBox="0 0 8 8"
                      fill="none"
                    >
                      <path
                        d="M1.66675 3.99999H6.33341M4.00008 1.66666V6.33332"
                        stroke={isInArchive ? theme.colors.white : theme.colors.territory}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </S.PlusBtn>
                )}
              </S.Tag>
            ) : isSilenced ? (
              !isInArchive && (
                <S.PokeBtn
                  type="button"
                  onClick={(event) => handleActionClick(event, onPoke)}
                  $isInArchive={isInArchive}
                >
                  콕 찌르기
                </S.PokeBtn>
              )
            ) : (
              !isInArchive && (
                <S.RequestBtn
                  type="button"
                  disabled={isTagRequestDisabled}
                  onClick={(event) => handleActionClick(event, onRequest)}
                  $isInArchive={isInArchive}
                >
                  {tagRequestLabel}
                </S.RequestBtn>
              )
            )}
          </S.TagBox>
          <S.BtnBox>
            <button
              type="button"
              disabled={isBookmarkDisabled}
              aria-label={isBookmarked ? "북마크 취소" : "북마크"}
              onClick={(event) => handleActionClick(event, onBookmark)}
            >
              <S.IconImg
                src={isBookmarked ? bookmarkFilledIcon : bookmarkOutlineIcon}
                alt=""
                $isInArchive={isInArchive}
              />
            </button>
            <button
              type="button"
              aria-label="공유하기"
              disabled={isShareDisabled}
              onClick={(e) => {
                e.stopPropagation(); // 이벤트 버블링 중단 (Archive 클릭 방지)
                if (isShareDisabled) return;
                onShare(); // 기존 공유 로직 실행
              }}
            >
              <S.IconImg src={shareIcon} alt="" $isInArchive={isInArchive} />
            </button>
          </S.BtnBox>
        </S.TagContainer>
      </S.Container>
    );
  }
);

export default QuoteFeed;
