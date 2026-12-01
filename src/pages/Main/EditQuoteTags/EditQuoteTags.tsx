import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import { useQuotesByDateQuery } from "@/hooks/queries/useQuoteQueries";
import useAnimatedToggle from "@/hooks/ui/useAnimatedToggle";
import useModalDialog from "@/hooks/ui/useModalDialog";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";
import { getNotificationFeedPath } from "@/utils/notification/getNotificationFeedPath";

import * as S from "./EditQuoteTags.styles";
import DateHeader from "../components/DateHeader/DateHeader";
import HomeBox from "../components/HomeBox/HomeBox";
import NewQuote from "../components/NewQuote/NewQuote";
import XHeader from "../components/XHeader/XHeader";

export default function EditQuoteTags() {
  const navigate = useNavigate();
  const location = useLocation();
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
  const fromFeed = location.state?.fromFeed === true;
  const fromNotification = returnTo === "/notification";
  const handleClose = () => {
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
  const { data: quotesData, isLoading } = useQuotesByDateQuery(displayDate);
  const myQuote =
    quoteId !== undefined
      ? (quotesData?.myQuotes.find((quote) => quote.id === quoteId) ?? null)
      : (quotesData?.myQuotes[0] ?? null);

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
      <PageTitle title="태그 수정" heading />
      {isLoading && <Spinner />}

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

      <HomeBox date={date} myQuote={myQuote} />
      {myQuote && (
        <NewQuote
          quote={{
            id: myQuote.id,
            content: myQuote.content,
            authorName: myQuote.authorNickname,
            taggedNicknames: myQuote.taggedNicknames,
            tags: myQuote.tags,
          }}
          mode="fix"
          onSaved={handleSaved}
        />
      )}
    </S.Container>
  );
}
