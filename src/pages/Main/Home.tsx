import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { useArchivesByDateQuery } from "@/hooks/queries/useArchiveQueries";
import { useMyGroupsQuery } from "@/hooks/queries/useGroupQueries";
import { useMyProfileQuery } from "@/hooks/queries/useProfileQueries";
import {
  useQuotesByDateQuery,
  useQuotesFeedQuery,
} from "@/hooks/queries/useQuoteQueries";
import { useImageShare } from "@/hooks/share/useImageShare";
import useAnimatedToggle from "@/hooks/ui/useAnimatedToggle";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";

import DateHeader from "./components/DateHeader/DateHeader";
import FeedList from "./components/FeedList/FeedList";
import HomeBox from "./components/HomeBox/HomeBox";
import HomeSideMenu from "./components/HomeSideMenu/HomeSideMenu";
import XHeader from "./components/XHeader/XHeader";
import * as S from "./Main.styles";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);

  const {
    active,
    toggle: toggleMenu,
    isVisible: isToggleVisible,
    close: closeToggle,
  } = useAnimatedToggle();

  const { date } = useParams();
  const displayDate = date ? date : formatDateToYYYYMMDD(new Date());
  const {
    data: quotesData,
    isLoading: isQuotesLoading,
    isError: isQuotesError,
  } = useQuotesByDateQuery(displayDate, selectedGroupId ?? undefined);
  const {
    data: feedData,
    isLoading: isFeedLoading,
    isError: isFeedError,
  } = useQuotesFeedQuery(displayDate, 0, selectedGroupId ?? undefined);
  const { data: archiveQuotes = [], isLoading: isArchivesLoading } =
    useArchivesByDateQuery(displayDate);
  const { data: myProfile, isLoading: isProfileLoading } = useMyProfileQuery();
  const {
    data: groups = [],
    isLoading: isGroupsLoading,
    isSuccess: isGroupsReady,
  } = useMyGroupsQuery();
  const apiMyQuote = quotesData?.myQuotes[0] || null;
  const archiveMyQuote = myProfile?.nickname
    ? archiveQuotes.find(
        (quote) =>
          quote.authorName === myProfile.nickname ||
          quote.authorNickname === myProfile.nickname
      )
    : undefined;
  const myQuote =
    apiMyQuote?.content || !archiveMyQuote
      ? apiMyQuote
      : {
          id: archiveMyQuote.id,
          content: archiveMyQuote.content,
          groupName: apiMyQuote?.groupName ?? "아직 그룹이 없습니다.",
          authorNickname:
            archiveMyQuote.authorName ??
            archiveMyQuote.authorNickname ??
            apiMyQuote?.authorNickname ??
            "사용자",
          birthYear:
            String(archiveMyQuote.authorBirthYear ?? apiMyQuote?.birthYear ?? 0),
          createDate: archiveMyQuote.createDate,
          taggedNicknames:
            archiveMyQuote.taggedMemberNames ??
            archiveMyQuote.taggedMembers ??
            apiMyQuote?.taggedNicknames ??
            [],
          tags: archiveMyQuote.tags ?? apiMyQuote?.tags,
          isBookmarked: archiveMyQuote.isBookmarked ?? apiMyQuote?.isBookmarked,
        };
  const otherQuotes = (feedData?.items ?? []).map((quote) => {
    const detail = quotesData?.otherQuotes.find((item) => item.id === quote.id);
    return {
      ...quote,
      tags: detail?.tags ?? quote.tags,
      myTagStatus: detail?.myTagStatus ?? quote.myTagStatus,
    };
  });
  const isLoading =
    isQuotesLoading ||
    isFeedLoading ||
    isArchivesLoading ||
    isGroupsLoading ||
    isProfileLoading;
  const profileImage = myProfile?.profileImage;
  const profileNickname = myProfile?.nickname || "사용자";
  const profileIntroduction = myProfile?.introduction || "자기소개가 없습니다.";
  const returnTo =
    location.state?.returnTo === "/notification" ? "/notification" : "/home";
  const closeDatedFeed = () => {
    if (location.state?.backToPrevious === true) navigate(-1);
    else navigate(returnTo, { replace: true });
  };
  const {
    shareStatus,
    showShareErrorToast,
    executeShare,
    resetShareStatus,
    closeShareErrorToast,
  } = useImageShare();

  useEffect(() => {
    // date 파라미터 유효성 검사
    if (date) {
      const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
      if (!isValidDate) {
        navigate("/not-found", { replace: true }); // 잘못된 형식이면 NotFound 페이지로 이동
        return; // 유효하지 않으면 데이터 요청 등 아래 로직을 실행하지 않음
      }
    }
  }, [date, navigate]);

  return (
    <S.Container>
      <PageTitle title="홈" heading />
      {isLoading && <Spinner />}

      {/* 아카이브 기능으로 다른 날짜로 이동했을 땐 홈으로 돌아가는 버튼 있는 헤더가 뜨는 게 나을 것 같아서 수정 */}
      {date ? (
        <XHeader onClose={closeDatedFeed} />
      ) : (
        <DateHeader onToggleMenu={toggleMenu} isMenuOpen={isToggleVisible} />
      )}

      {isToggleVisible && (
        <HomeSideMenu
          active={active}
          profileImage={profileImage}
          nickname={profileNickname}
          introduction={profileIntroduction}
          onClose={closeToggle}
        />
      )}

      <S.ScrollContent data-page-scroll="">
        <HomeBox
          date={date}
          myQuote={myQuote}
          onShare={executeShare}
          onEditTags={() =>
            navigate("/fix", { state: { date: displayDate, fromFeed: true } })
          }
        />
        <FeedList
          date={date}
          otherQuotes={otherQuotes}
          unwrittenMembers={quotesData?.unwrittenMembers ?? []}
          groups={groups}
          isGroupsReady={isGroupsReady}
          selectedGroupId={selectedGroupId}
          myMemberId={myProfile?.id}
          onSelectGroup={setSelectedGroupId}
          onShare={executeShare}
          isLoading={isLoading}
          isFeedError={isFeedError || isQuotesError}
          emptyMessage={feedData?.emptyMessage}
        />
        {shareStatus !== "nothing" && (
          <ToastModal
            isVisible={true}
            onClose={resetShareStatus}
            text={
              shareStatus === "sharing"
                ? "명언 이미지를 저장중입니다."
                : "명언 이미지를 저장했습니다."
            }
            isOnShare={shareStatus === "sharing"}
            showOverlay={false}
            variant="snackbar"
          />
        )}

        {showShareErrorToast && (
          <ToastModal
            isVisible={showShareErrorToast}
            onClose={closeShareErrorToast}
            text="이미지 저장에 실패했습니다."
            showOverlay={false}
            variant="snackbar"
          />
        )}
      </S.ScrollContent>
    </S.Container>
  );
}
