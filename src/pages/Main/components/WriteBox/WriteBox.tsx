import { useEffect, useId, useRef, useState } from "react";

import ToastModal from "@/components/ToastModal/ToastModal";
import { isPortfolio } from "@/demo/mode";
import type { QuoteDraft } from "@/types/feed.type";
import { codePointInputProps, countCodePoints } from "@/utils/codePoint";
import type { AiRequestState } from "@/utils/quote/aiUsage";
import { getQuoteInputError } from "@/utils/quote/quoteInput";
import { bindQuoteInputBoundary } from "@/utils/quote/quoteInputBoundary";

import * as S from "./WriteBox.styles";

interface WriteBoxProps {
  value: string;
  aiRequestState: AiRequestState;
  isRecommendMode?: boolean;
  isResultMode?: boolean;
  onChange: (value: string) => void;
  onComplete: (data: QuoteDraft) => void;
  onAI: (text: string) => void;
}

export default function WriteBox({
  value,
  aiRequestState,
  isRecommendMode = false,
  isResultMode = false,
  onChange,
  onComplete,
  onAI,
}: WriteBoxProps) {
  const fieldId = useId();
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const field = textAreaRef.current;
    if (!field || isRecommendMode || isResultMode) return;
    return bindQuoteInputBoundary(field, onChange, 50);
  }, [onChange, isRecommendMode, isResultMode]);
  const countId = `${fieldId}-count`;
  const guideId = `${fieldId}-guide`;
  const infoId = `${fieldId}-info`;
  const infoButtonRef = useRef<HTMLButtonElement>(null);
  const infoWrapRef = useRef<HTMLDivElement | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const today = new Date();

  const month = today.getMonth() + 1; // 0부터 시작
  const date = today.getDate();

  const dayNames = [
    "일요일",
    "월요일",
    "화요일",
    "수요일",
    "목요일",
    "금요일",
    "토요일",
  ];
  const day = dayNames[today.getDay()];
  const trimmedText = value.trim();
  const trimmedLength = countCodePoints(trimmedText);
  const canUseAi = trimmedLength > 0 && aiRequestState === "available";
  const aiButtonLabel = {
    loading: "사용량 확인 중",
    unavailable: isPortfolio ? "AI 추천 이용 불가" : "AI 추천 받기",
    exhausted: "오늘 추천 횟수 소진",
    available: "AI 추천 받기",
  }[aiRequestState];
  const canGoNext = trimmedLength > 0 && trimmedLength <= 30;
  const handleAiClick = () => {
    if (!canUseAi) return;
    const error = getQuoteInputError(value, "ai");
    if (error) {
      setToastMessage(error);
      return;
    }

    onAI(value);
  };
  const handleSubmit = () => {
    const error = getQuoteInputError(value, "quote");
    if (error) {
      setToastMessage(error);
      return;
    }
    onComplete({
      content: trimmedText,
      authorName: "", // 서버 저장 전이므로 비워도 됨
      authorBirthYear: undefined,
    });
  };

  useEffect(() => {
    if (!showInfo) return;

    const handleOutsidePointerDown = (event: MouseEvent | TouchEvent) => {
      if (infoWrapRef.current?.contains(event.target as Node)) return;
      setShowInfo(false);
    };

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("touchstart", handleOutsidePointerDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
      document.removeEventListener("touchstart", handleOutsidePointerDown);
    };
  }, [showInfo]);

  return (
    <>
      {toastMessage && (
        <ToastModal
          isVisible={Boolean(toastMessage)}
          onClose={() => setToastMessage("")}
          text={toastMessage}
        />
      )}
      <S.Container>
        <S.Datebox>
          <S.Month>
            {month}/{date}
          </S.Month>
          <S.Weekend>{day}</S.Weekend>
        </S.Datebox>
        <S.WriteBox>
          <S.TextArea
            ref={textAreaRef}
            aria-label="명언 내용"
            aria-describedby={
              !isRecommendMode && !isResultMode
                ? `${countId} ${guideId}`
                : countId
            }
            value={value}
            {...codePointInputProps(onChange, 50)}
            readOnly={isRecommendMode || isResultMode}
            placeholder={
              isResultMode
                ? ""
                : "오늘 있었던 일을 바탕으로\n나만의 명언을 남겨보세요."
            }
          />
          <S.LineWrap>
            <S.Line />
            <S.Line />
            <S.Line />
          </S.LineWrap>
        </S.WriteBox>
        <S.CountText id={countId}>{countCodePoints(value)}자/50자</S.CountText>
      </S.Container>
      {!isRecommendMode && !isResultMode && (
        <S.WriteBody>
          <S.GuideBox>
            <S.Guide id={guideId}>
              {isPortfolio && aiRequestState === "unavailable" ? (
                "작성한 글은 이 브라우저에 저장돼요."
              ) : (
                <>
                  오늘의 명언을 직접 적고 <br />
                  그대로 게시하거나 <br />
                  AI에게 명언을 추천 받을 수 있어요.
                </>
              )}
            </S.Guide>
            <S.InfoWrap
              ref={infoWrapRef}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !showInfo) return;
                event.preventDefault();
                event.stopPropagation();
                setShowInfo(false);
                infoButtonRef.current?.focus({ preventScroll: true });
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setShowInfo(false);
                }
              }}
            >
              <S.InfoButton
                ref={infoButtonRef}
                type="button"
                aria-label="명언 작성 안내"
                aria-expanded={showInfo}
                aria-controls={showInfo ? infoId : undefined}
                onClick={() => setShowInfo((prev) => !prev)}
              >
                i
              </S.InfoButton>
              {showInfo && (
                <S.InfoBubble id={infoId} role="status">
                  30자가 넘어가는 글은 AI 추천 받기를 사용해야 등록할 수
                  있습니다.
                </S.InfoBubble>
              )}
            </S.InfoWrap>
          </S.GuideBox>
          <S.ActionBar>
            <S.ActionButton
              type="button"
              disabled={!canUseAi}
              onClick={handleAiClick}
            >
              {aiButtonLabel}
            </S.ActionButton>
            <S.ActionButton
              type="button"
              disabled={!canGoNext}
              onClick={handleSubmit}
            >
              다음으로
            </S.ActionButton>
          </S.ActionBar>
        </S.WriteBody>
      )}
    </>
  );
}
