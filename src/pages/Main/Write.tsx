import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import PageTitle from "@/components/PageTitle/PageTitle";
import ToastModal from "@/components/ToastModal/ToastModal";
import { useAiUsageQuery } from "@/hooks/queries/useQuoteQueries";
import type { CreatedQuote } from "@/types/feed.type";
import { getAiRequestState } from "@/utils/quote/aiUsage";

import NewQuote from "./components/NewQuote/NewQuote";
import RecommendList from "./components/RecommendList/RecommendList";
import WriteBox from "./components/WriteBox/WriteBox";
import XHeader from "./components/XHeader/XHeader";
import * as S from "./Main.styles";

type WriteStep = "write" | "recommend" | "tag";
type QuoteSource = "direct" | "ai";

export default function Write() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStep, setActiveStep] = useState<WriteStep>("write");
  const scrollContentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollContentRef.current) scrollContentRef.current.scrollTop = 0;
  }, [activeStep]);
  const [quoteSource, setQuoteSource] = useState<QuoteSource>("direct");
  const [createdQuote, setCreatedQuote] = useState<CreatedQuote | null>(null);
  const [draftText, setDraftText] = useState("");
  const [diaryText, setDiaryText] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const {
    data: aiUsage,
    isFetching: isAiUsageLoading,
    isError: isAiUsageError,
  } = useAiUsageQuery();
  const aiRequestState = getAiRequestState(
    aiUsage,
    isAiUsageLoading,
    isAiUsageError
  );
  const returnTo =
    location.state?.returnTo === "/notification" ? "/notification" : "/home";
  const hasDraft =
    draftText.trim().length > 0 ||
    diaryText.trim().length > 0 ||
    createdQuote !== null ||
    activeStep !== "write";
  const leaveWrite = () => {
    if (location.state?.backToPrevious === true || returnTo === "/notification") {
      navigate(-1);
    } else {
      navigate(returnTo, { replace: true });
    }
  };
  const handleClose = () => {
    if (isPublishing) return;
    if (hasDraft) {
      setShowExitModal(true);
      return;
    }

    leaveWrite();
  };

  return (
    <>
      <PageTitle title="명언 작성하기" heading />
      <S.Container>
        {showExitModal && (
          <ConfirmModal
            question=""
            lines={["저장하지 않고 나가시겠어요?"]}
            description="작성한 글은 저장되지 않습니다."
            cancelText="돌아가기"
            confirmText="나가기"
            confirmColor="danger"
            variant="card"
            onClose={() => setShowExitModal(false)}
            onConfirm={leaveWrite}
          />
        )}
        {activeStep === "write" && (
          <ToastModal errorMessage={isAiUsageError ? "AI 사용량을 확인하지 못했어요." : ""} />
        )}
        <XHeader showHomeButton={false} onClose={handleClose} />

        <S.ScrollContent ref={scrollContentRef} data-page-scroll="">
          <WriteBox
            value={
              activeStep === "tag" && createdQuote
                ? createdQuote.content
                : draftText
            }
            onChange={setDraftText}
            aiRequestState={aiRequestState}
            isRecommendMode={activeStep === "recommend"}
            isResultMode={activeStep === "tag"}
            onComplete={(data) => {
              setQuoteSource("direct");
              setCreatedQuote({
                content: data.content,
                authorName: data.authorName || "",
                authorBirthYear: data.authorBirthYear ?? null,
                taggedNicknames: data.taggedMemberNames,
              });
              setActiveStep("tag");
            }}
            onAI={(text) => {
              setDiaryText(text);
              setActiveStep("recommend");
            }}
          />

          {activeStep === "recommend" && (
            <RecommendList
              content={diaryText}
              aiUsage={aiUsage}
              aiRequestState={aiRequestState}
              onBack={() => setActiveStep("write")}
              onSelectComplete={(aiText) => {
                setQuoteSource("ai");
                setCreatedQuote({
                  content: aiText,
                  originalContent: diaryText,
                  summary: aiText,
                  authorName: "QuoteMe AI",
                  authorBirthYear: null,
                });
                setActiveStep("tag");
              }}
            />
          )}

          {activeStep === "tag" && createdQuote && (
            <NewQuote
              quote={createdQuote}
              onSubmittingChange={setIsPublishing}
              onBack={() =>
                setActiveStep(quoteSource === "ai" ? "recommend" : "write")
              }
            />
          )}
        </S.ScrollContent>
      </S.Container>
    </>
  );
}
