import { useId, useState } from "react";

import type { Notification } from "@/types/notification.type";
import { formatTimeAgo } from "@/utils/date/formatTimeAgo";
import { notificationLetter } from "@/utils/notification/notificationAvatar";

import * as S from "./NotificationLog.styles";

interface NotificationLogProps {
  notification: Notification;
  photo?: string;
  onClick?: () => void;
  disabled?: boolean;
  busy?: boolean;
}

/**
 * 알림 로그 컴포넌트
 * @param props
 * @param props.notification 알림 객체
 * @param props.onClick 클릭 이벤트 핸들러
 * @example
 * <NotificationLog
 *  notification={notification}
 *  onClick={handleClick}
 * />
 * @returns
 */
export default function NotificationLog({
  notification,
  photo,
  onClick,
  disabled = false,
  busy = false,
}: NotificationLogProps) {
  const readStatusId = useId();
  const { message, senderName, type, createDate } = notification;
  const formattedTimeAgo = createDate ? formatTimeAgo(createDate) : "";
  const isGroupNotification = type.startsWith("GROUP");
  const isTagNotification = type.startsWith("TAG");
  const category =
    type === "QUOTE_REMINDER"
      ? "명언"
      : isGroupNotification
        ? "그룹"
        : isTagNotification
          ? "태그"
          : "친구";
  const [failedPhoto, setFailedPhoto] = useState<string>();

  const renderMessage = () => {
    if (message) {
      return message;
    }

    switch (type) {
      case "QUOTE_REMINDER":
        return <>오늘의 명언을 작성할 시간이에요!</>;
      case "GROUP":
      case "GROUP_INVITE":
        return <>님이 그룹에 초대했습니다.</>;
      case "GROUP_ACCEPT":
        return <>님이 그룹 초대를 수락했습니다.</>;
      case "GROUP_JOIN_REQUEST":
        return <>님이 그룹 가입을 요청했습니다.</>;
      case "GROUP_REJECT":
        return <>님이 그룹 가입 요청을 거절했습니다.</>;
      case "FRIEND_REQUEST":
        return <>님이 친구 요청을 보냈습니다.</>;
      case "FRIEND_ACCEPTED":
        return <>님이 친구 요청을 수락했습니다.</>;
      case "TAG":
        return <>님이 태그했습니다.</>;
      case "TAG_ACCEPTED":
        return <>님이 태그 요청을 수락했습니다.</>;
      case "TAG_REQUEST":
        return <>님이 태그를 요청하였습니다.</>;
      case "POKE":
        return <>님이 콕 찔렀습니다.</>;
      default:
        return null;
    }
  };

  return (
    <S.Container
      type="button"
      aria-disabled={disabled}
      aria-busy={busy}
      onClick={disabled ? undefined : onClick}
      aria-describedby={readStatusId}
    >
      <span id={readStatusId} hidden>
        {notification.isRead ? "읽은 알림" : "읽지 않은 알림"}
      </span>
      {photo && failedPhoto !== photo ? (
        <S.Photo
          key={photo}
          src={photo}
          alt=""
          onError={() => setFailedPhoto(photo)}
        />
      ) : (
        <S.Icon aria-hidden="true" $isRead={notification.isRead}>
          {notificationLetter(type)}
        </S.Icon>
      )}
      <S.Wrapper>
        <S.TextBox>
          <S.Category>{category}</S.Category>
          <S.Message $isRead={notification.isRead}>
            {!message && type !== "QUOTE_REMINDER" && senderName}
            {renderMessage()}
          </S.Message>
        </S.TextBox>
        <S.Timestamp>{formattedTimeAgo}</S.Timestamp>
      </S.Wrapper>
    </S.Container>
  );
}
