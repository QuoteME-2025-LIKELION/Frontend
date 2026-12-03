import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import type { NoticeSummary } from "@/api/noticeApi";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { isPortfolio } from "@/demo/mode";
import { useNoticesQuery } from "@/hooks/queries/useNoticeQueries";

import * as S from "./Notice.styles";

const INITIAL_NEWS_COUNT = 3;

function formatNoticeDate(date: string | null) {
  return date ? date.slice(0, 10).replaceAll("-", ".") : "";
}

function isImportantNotice(notice: NoticeSummary) {
  return notice.important;
}

export default function Notice() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { data: notices, isError, isPending } = useNoticesQuery();
  const [visibleNewsCount, setVisibleNewsCount] = useState(INITIAL_NEWS_COUNT);

  const importantNotices = useMemo(
    () => notices?.filter(isImportantNotice) ?? [],
    [notices]
  );
  const newsNotices = useMemo(
    () => notices?.filter((notice) => !isImportantNotice(notice)) ?? [],
    [notices]
  );
  const visibleNews = newsNotices.slice(0, visibleNewsCount);

  const handleBack = () => {
    if (state?.backToPrevious === true) navigate(-1);
    else navigate("/home", { replace: true });
  };

  return (
    <>
      <PageTitle title="공지사항" />
      <S.Container>
        <Header
          showBackBtn={true}
          showXBtn={false}
          title="공지사항"
          backgroundColor="primary"
          onClickBackBtn={handleBack}
        />
        {isPending && (
          <S.Empty>
            <Spinner inline tone="primary" label="공지사항을 불러오는 중입니다." />
          </S.Empty>
        )}
        <ToastModal errorMessage={isError ? "공지사항을 불러오지 못했어요." : ""} />
        {notices !== undefined && (
          <>
            <S.TopSection>
              <S.SectionTitle $light>중요 공지</S.SectionTitle>
              {importantNotices.length > 0 ? (
                <S.ImportantList>
                  {importantNotices.map((notice) => (
                    <S.ImportantItem key={notice.id}>
                      <S.ImportantTitle>{notice.title}</S.ImportantTitle>
                      <S.ImportantDate>
                        {formatNoticeDate(notice.createDate)}
                      </S.ImportantDate>
                      {isPortfolio && notice.content?.trim() && (
                        <S.ImportantContent>{notice.content}</S.ImportantContent>
                      )}
                    </S.ImportantItem>
                  ))}
                </S.ImportantList>
              ) : (
                <S.Empty>등록된 중요 공지가 없습니다.</S.Empty>
              )}
            </S.TopSection>
            <S.NewsSection>
              <S.SectionTitle>소식</S.SectionTitle>
              {visibleNews.length > 0 ? (
                <S.NewsList>
                  {visibleNews.map((notice) => (
                    <S.NewsItem key={notice.id}>
                      <S.NewsTitle>{notice.title}</S.NewsTitle>
                      <S.NewsDate>
                        {formatNoticeDate(notice.createDate)}
                      </S.NewsDate>
                      <S.NewsContent>
                        {notice.content ?? "공지 내용을 확인해 주세요."}
                      </S.NewsContent>
                    </S.NewsItem>
                  ))}
                </S.NewsList>
              ) : (
                <S.Empty>등록된 소식이 없습니다.</S.Empty>
              )}
              {visibleNewsCount < newsNotices.length && (
                <S.MoreButton
                  type="button"
                  onClick={() =>
                    setVisibleNewsCount((prev) => prev + INITIAL_NEWS_COUNT)
                  }
                >
                  더보기
                </S.MoreButton>
              )}
            </S.NewsSection>
          </>
        )}
      </S.Container>
    </>
  );
}
