import type { Friend } from "@/types/friend.type";
import type { Notification } from "@/types/notification.type";

type Sender = Pick<Notification, "type" | "targetId" | "senderName">;

export function createNotificationAvatar(friends: Friend[]) {
  const byId = new Map<number, string>();
  const byName = new Map<string, string | undefined>();
  for (const friend of friends) {
    const image = friend.profileImage?.trim();
    const photo =
      image && image !== "/favicons/favicon-96x96.png" ? image : undefined;
    if (photo) byId.set(friend.id, photo);
    // 사진이 없는 동명이인도 중복으로 처리한다.
    byName.set(
      friend.nickname,
      byName.has(friend.nickname) ? undefined : photo
    );
  }

  return ({ type, targetId, senderName }: Sender) => {
    if (type === "GROUP_INVITE" || type === "TAG" || type.startsWith("TAG_")) {
      // 그룹 초대와 태그의 targetId는 그룹 또는 명언 번호다.
      return senderName ? byName.get(senderName) : undefined;
    }
    if (
      type === "POKE" ||
      type === "FRIEND_ACCEPTED" ||
      type === "FRIEND_REQUEST"
    ) {
      return targetId != null ? byId.get(targetId) : undefined;
    }
    return undefined;
  };
}

export function notificationLetter(type: string) {
  return type.startsWith("GROUP") ? "G" : "Q";
}
