import type { Friend } from "@/types/friend.type";
import type { Group } from "@/types/group.type";

// 목록에 필요한 회원 ID와 닉네임을 갖춘 행만 통과시킨다.
export const isValidFriend = (data: unknown): data is Friend => {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const friend = data as Partial<Friend>;
  return typeof friend.id === "number" && typeof friend.nickname === "string";
};

// 목록에 필요한 그룹 ID와 표시 이름을 갖춘 행만 통과시킨다.
export const isValidGroup = (data: unknown): data is Group => {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const group = data as Partial<Group>;
  return typeof group.id === "number" && typeof group.name === "string";
};
