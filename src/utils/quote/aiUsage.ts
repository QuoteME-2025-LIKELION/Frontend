import type { AiUsageApiResponse, AiUsageResponse } from "@/api/quoteApi";

export type AiRequestState =
  | "loading"
  | "unavailable"
  | "exhausted"
  | "available";

// 서버 사용량 필드를 통일하고 잘못된 값은 소진으로 오인하지 않도록 거부한다.
export function normalizeAiUsage(data: AiUsageApiResponse): AiUsageResponse {
  const usedCount = data.usedCount ?? data.used;
  const remainingCount = data.remainingCount ?? data.remaining;
  const limitPerDay = data.limitPerDay ?? data.limit;
  // 횟수로 사용할 수 있는 숫자인지 검사하고, 통과한 값의 타입을 number로 좁힌다.
  const isCount = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value >= 0;
  if (
    !isCount(usedCount) ||
    !isCount(remainingCount) ||
    !isCount(limitPerDay) ||
    remainingCount > limitPerDay
  ) {
    throw new Error("Invalid AI usage response");
  }
  return { usedCount, remainingCount, limitPerDay, ...(data.enabled === false && { enabled: false }) };
}

// 유효한 사용량 조회가 끝난 뒤에만 남은 횟수로 소진 여부를 판정한다.
export function getAiRequestState(
  usage: AiUsageResponse | undefined,
  isFetching: boolean,
  isError: boolean
): AiRequestState {
  if (isFetching) return "loading";
  if (isError || !usage || usage.enabled === false) return "unavailable";
  return usage.remainingCount > 0 ? "available" : "exhausted";
}
