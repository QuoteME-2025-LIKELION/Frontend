export const GROUP_CAPACITY_MESSAGE = "최대 인원 5명이 찼어요.";
const SERVER_CAPACITY_MESSAGE = "최대 인원 5명이 가득 차 들어갈 수 없어요";
const DEFAULT_MESSAGE = "그룹 초대 승인에 실패했습니다.";

// 서버에서 정원 초과로 확인된 400 응답만 전용 안내로 바꾼다.
export function getGroupInvitationErrorMessage(status: number | undefined, data: unknown): string {
  if (status !== 400 || typeof data !== "object" || data === null) return DEFAULT_MESSAGE;
  const body = data as { message?: unknown; msg?: unknown };
  const isCapacityError = [body.message, body.msg].some(
    (message) => typeof message === "string" &&
      message.replace(/^400-1\s*-\s*/, "").trim() === SERVER_CAPACITY_MESSAGE
  );
  return isCapacityError ? GROUP_CAPACITY_MESSAGE : DEFAULT_MESSAGE;
}
