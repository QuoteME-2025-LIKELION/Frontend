// 코드에서 스크롤을 이동할 때 기기의 모션 감소 설정을 반영한다.
export function getPreferredScrollBehavior(): ScrollBehavior {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}
