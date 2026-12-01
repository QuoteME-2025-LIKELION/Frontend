import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { useArchivesByDateQuery } from "@/hooks/queries/useArchiveQueries";
import { useQuotesByDateQuery } from "@/hooks/queries/useQuoteQueries";
import { useImageShare } from "@/hooks/share/useImageShare";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";
import {
  getNotificationFeedPath,
  getNotificationQuoteDate,
} from "@/utils/notification/getNotificationFeedPath";
import { resolveOwnQuote } from "@/utils/quote/resolveOwnQuote";

import * as S from "./EditQuoteTags.styles";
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
      <XHeader onClose={handleClose} disabled={isSaving} />
      <ToastModal
        errorMessage={isLoadError && !myQuote ? "태그 정보를 불러오지 못했어요." : ""}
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

      {isLoading && !myQuote && (
        <Spinner inline tone="primary" label="명언 불러오는 중" />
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
