import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { useArchivesByDateQuery } from "@/hooks/queries/useArchiveQueries";
import { useQuotesByDateQuery } from "@/hooks/queries/useQuoteQueries";
import { useImageShare } from "@/hooks/share/useImageShare";
import useAnimatedToggle from "@/hooks/ui/useAnimatedToggle";
import useModalDialog from "@/hooks/ui/useModalDialog";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";
import {
  getNotificationFeedPath,
  getNotificationQuoteDate,
} from "@/utils/notification/getNotificationFeedPath";
import { resolveOwnQuote } from "@/utils/quote/resolveOwnQuote";

import * as S from "./EditQuoteTags.styles";
import DateHeader from "../components/DateHeader/DateHeader";
import HomeBox from "../components/HomeBox/HomeBox";
import NewQuote from "../components/NewQuote/NewQuote";
import XHeader from "../components/XHeader/XHeader";

export default function EditQuoteTags() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSaving, setIsSaving] = useState(false);
  const date = location.state?.date as string | undefined;
  const quoteId = location.state?.quoteId as number | undefined;
  const returnTo =
    location.state?.returnTo === "/notification" ? "/notification" : "/home";

  const {
    active,
    toggle: toggleMenu,
    isVisible: isToggleVisible,
    close: closeToggle,
  } = useAnimatedToggle();

  const dialogRef = useModalDialog(isToggleVisible);

  const displayDate = date ? date : formatDateToYYYYMMDD(new Date());
  const validDate = getNotificationQuoteDate(displayDate);
  const fromFeed = location.state?.fromFeed === true;
  const fromNotification = returnTo === "/notification";
  const handleClose = () => {
    if (isSaving) return;
    if (fromFeed || fromNotification) navigate(-1);
    else navigate(returnTo, { replace: true });
  };
  const handleSaved = () => {
    if (fromFeed) navigate(-1);
    else {
      navigate(getNotificationFeedPath(displayDate), {
        replace: true,
        state: { returnTo, backToPrevious: fromNotification },
      });
    }
  };
  const daily = useQuotesByDateQuery(validDate ?? undefined);
  const dailyQuote = resolveOwnQuote(daily.data?.myQuotes, undefined, quoteId);
  const archive = useArchivesByDateQuery(
    daily.data && !dailyQuote ? validDate : null
  );
  const myQuote =
    dailyQuote ??
    resolveOwnQuote(daily.data?.myQuotes, archive.data, quoteId);
  const isLoading = daily.isLoading || archive.isLoading;
  const isLoadError = daily.isError || archive.isError;
  const {
    shareStatus,
    executeShare,
    resetShareStatus,
    showShareErrorToast,
    closeShareErrorToast,
  } = useImageShare();

  useEffect(() => {
    if (!validDate) navigate("/not-found", { replace: true });
  }, [validDate, navigate]);

  return (
    <S.Container>
      <PageTitle title="태그 수정" heading />
      {isLoading && <Spinner />}
      <ToastModal
        errorMessage={isLoadError && !myQuote ? "명언을 불러오지 못했어요." : ""}
        showOverlay={false}
      />
      {shareStatus !== "nothing" && (
        <ToastModal
          isVisible
          onClose={resetShareStatus}
          text={
            shareStatus === "sharing"
              ? "명언 이미지를 저장 중이에요."
              : "명언 이미지를 저장했어요."
          }
          isOnShare={shareStatus === "sharing"}
          showOverlay={false}
        />
      )}
      {showShareErrorToast && (
        <ToastModal
          isVisible
          onClose={closeShareErrorToast}
          text="이미지 저장에 실패했습니다."
          showOverlay={false}
        />
      )}

      {/* 아카이브 기능으로 다른 날짜로 이동했을 땐 홈으로 돌아가는 버튼 있는 헤더가 뜨는 게 나을 것 같아서 수정 */}
      {date ? (
        <XHeader onClose={handleClose} />
      ) : (
        <DateHeader onToggleMenu={toggleMenu} isMenuOpen={isToggleVisible} />
      )}

      {isToggleVisible && (
        <S.Toggle
          ref={dialogRef}
          $active={active}
          aria-label="내 메뉴"
          aria-modal="true"
          onCancel={(event) => {
            event.preventDefault();
            closeToggle();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeToggle();
          }}
        >
          <S.ToggleBtn type="button" onClick={() => navigate("/friend-group")}>
            친구 및 그룹
          </S.ToggleBtn>
          <S.ToggleBtn
            onClick={() =>
              navigate("/profile-center", {
                state: { from: "/home", backToPrevious: true }, // home 페이지(메인 화면에서 바로 왔다고 표시)
              })
            }
          >
            프로필 관리
          </S.ToggleBtn>
          <S.ToggleBtn
            type="button"
            onClick={() => navigate("/notification-setting")}
          >
            알림 설정
          </S.ToggleBtn>
        </S.Toggle>
      )}

      {!isLoading && !isLoadError && !myQuote && (
        <S.Status>해당 명언을 찾을 수 없어요.</S.Status>
      )}
      {myQuote && (
        <>
          <HomeBox date={date} myQuote={myQuote} onShare={executeShare} />
          <NewQuote
            key={myQuote.id}
            quote={{
              id: myQuote.id,
              content: myQuote.content,
              authorName: myQuote.authorNickname,
              taggedNicknames: myQuote.taggedNicknames,
              tags: myQuote.tags,
            }}
            mode="fix"
            onSaved={handleSaved}
            onSubmittingChange={setIsSaving}
          />
        </>
      )}
    </S.Container>
  );
}
