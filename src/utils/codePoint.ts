import type { ChangeEvent, CompositionEvent } from "react";

// 보조 평면 이모지도 하나로 세도록 문자열을 코드포인트 단위로 센다.
export const countCodePoints = (value: string) => Array.from(value).length;
// 서로게이트 쌍을 유지하며 지정한 글자 수까지 자른다.
export const sliceCodePoints = (value: string, limit: number) =>
  Array.from(value).slice(0, limit).join("");

// 한글 조합이 끝난 뒤 코드포인트 기준 입력 한도를 적용한다.
export function codePointInputProps(onChange: (value: string) => void, limit: number) {
  return {
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.currentTarget.value;
      onChange((event.nativeEvent as InputEvent).isComposing ? value : sliceCodePoints(value, limit));
    },
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange(sliceCodePoints(event.currentTarget.value, limit));
    },
  };
}
