// 자모를 제외한 실제 문자 존재 여부를 확인한다.
export function hasQuoteText(value: string): boolean {
  const withoutJamo = value.normalize("NFC").replace(
    /[\u1100-\u11ff\u3130-\u318f\ua960-\ua97f\ud7b0-\ud7ff\uffa0-\uffdc]/gu,
    ""
  );
  return /\p{L}/u.test(withoutJamo);
}

export const QUOTE_TEXT_REQUIRED_MESSAGE =
  "초성·숫자·특수문자·이모지만으로는 작성할 수 없어요.";

// 직접 작성과 AI 원문에 각각 글자 조건과 길이 제한을 적용한다.
export function getQuoteInputError(value: string, mode: "quote" | "ai"): string | null {
  const text = value.trim();
  const length = Array.from(text).length;
  if (!hasQuoteText(text)) return QUOTE_TEXT_REQUIRED_MESSAGE;
  if (mode === "ai" && length < 16) return "16자 이상부터 추천받을 수 있어요.";
  if (length > (mode === "ai" ? 50 : 30)) {
    return mode === "ai"
      ? "AI 추천 원문은 50자 이하로 입력해 주세요."
      : "명언은 30자 이하로 입력해 주세요.";
  }
  return null;
}
