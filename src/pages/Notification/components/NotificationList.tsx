import { useMemo } from "react";

import { useFriendsQuery } from "@/hooks/queries/useFriendQueries";
import type { Notification } from "@/types/notification.type";
import { createNotificationAvatar } from "@/utils/notification/notificationAvatar";

import * as S from "../Notification.styles";
import NotificationLog from "../NotificationLog/NotificationLog";

interface NotificationListProps {
  notifications: Notification[];
  openingId: number | null;
  onNotificationClick: (notification: Notification) => void;
}

/**
 * 알림 목록 또는 빈 상태를 렌더링
 */
export default function NotificationList({
  notifications,
  openingId,
  onNotificationClick,
}: NotificationListProps) {
  const { data: friends } = useFriendsQuery(notifications.length > 0);
  const getPhoto = useMemo(
    () => createNotificationAvatar(friends ?? []),
    [friends]
  );

  if (notifications.length === 0) {
    return (
      <S.Message>
        <S.MessageText>도착한 알림이 없어요</S.MessageText>
        <S.MessageText>알림이 오면 바로 알려드릴게요</S.MessageText>
      </S.Message>
    );
  }

  return (
    <S.NotificationList>
      <S.NotificationWrapper>
        {notifications.map((item) => (
          <NotificationLog
            key={item.id}
            notification={item}
            photo={getPhoto(item)}
            disabled={openingId !== null}
            busy={openingId === item.id}
            onClick={() => onNotificationClick(item)}
          />
        ))}
      </S.NotificationWrapper>
    </S.NotificationList>
  );
}
