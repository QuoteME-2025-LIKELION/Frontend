import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { quoteApi } from "@/api/quoteApi";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import {
  useMarkNotificationReadMutation,
  useNotificationsQuery,
  useUnreadNotificationCountQuery,
} from "@/hooks/queries/useNotificationsQuery";
import { quoteQueryKeys } from "@/hooks/queries/useQuoteQueries";
import useNotificationStore from "@/stores/useNotificationStore";
import type { Notification } from "@/types/notification.type";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";
import {
  getNotificationFeedPath,
  getNotificationQuoteDate,
} from "@/utils/notification/getNotificationFeedPath";
import { getWritingNotificationDestination } from "@/utils/notification/getWritingNotificationDestination";

import NotificationFilterTabs, {
  type NotificationFilter,
} from "./components/NotificationFilterTabs";
import NotificationList from "./components/NotificationList";
import * as S from "./Notification.styles";

export default function Notification() {
  const [selectedFilter, setSelectedFilter] =
    useState<NotificationFilter | null>(null);
  const navigate = useNavigate();
  const { state } = useLocation();
  const queryClient = useQueryClient();
  const [navigationError, setNavigationError] = useState("");
  const [openingId, setOpeningId] = useState<number | null>(null);
  const opening = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      opening.current = null;
    };
  }, []);

  const { setHasUnread } = useNotificationStore();

  // 알림 목록 조회와 읽음 처리 mutation을 React Query로 관리
  const {
    data: notifications,
    isError: isNotificationsError,
    isPending: isNotificationsPending,
  } = useNotificationsQuery(selectedFilter ?? undefined);
  const { data: unreadCount, isError: isUnreadCountError } =
    useUnreadNotificationCountQuery();
  const { mutateAsync: markNotificationRead } =
    useMarkNotificationReadMutation();

  // 전체 미읽음 수를 전역 unread 상태와 동기화
  useEffect(() => {
    if (isUnreadCountError || unreadCount === undefined) {
      return;
    }

    setHasUnread(unreadCount.count > 0);
  }, [isUnreadCountError, setHasUnread, unreadCount]);

  const sortedNotifications = [...(notifications ?? [])].sort(
    (a, b) => new Date(b.createDate).getTime() - new Date(a.createDate).getTime()
  );

  const handleClose = () => {
    opening.current = null;
    if (state?.backToPrevious === true) navigate(-1);
    else navigate("/home", { replace: true });
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (opening.current !== null) return;
    const id = notification.id;
    opening.current = id;
    setOpeningId(id);
    setNavigationError("");

    try {
      if (!notification.isRead) {
        try {
          await markNotificationRead(id);
        } catch {
          if (opening.current === id) {
            setNavigationError("알림을 읽음 처리하지 못했어요.");
          }
          return;
        }
      }
      if (opening.current !== id) return;

      // 알림 유형에 맞는 화면으로 이동
      const { type } = notification;
      switch (type) {
        case "GROUP":
        case "GROUP_ACCEPT":
        case "GROUP_JOIN_REQUEST":
          // 대상이 없는 알림에서는 잘못된 /group/null 경로로 이동하지 않는다.
          if (notification.targetId === null) {
            setNavigationError("알림의 대상 그룹을 확인할 수 없어요.");
            break;
          }
          navigate(`/group/${notification.targetId}`, {
            state: { returnTo: "/notification", backToPrevious: true },
          });
          break;
        case "GROUP_INVITE":
        case "FRIEND_REQUEST":
          navigate("/friend-group/add", {
            state: { backToPrevious: true },
          });
          break;
        case "GROUP_REJECT":
        case "FRIEND_ACCEPTED":
          navigate("/friend-group", {
            state: { backToPrevious: true },
          });
          break;
        case "QUOTE_REMINDER":
        case "POKE": {
          const today = formatDateToYYYYMMDD(new Date());
          try {
            const quotes = await queryClient.fetchQuery({
              queryKey: quoteQueryKeys.byDate(today),
              queryFn: async () => (await quoteApi.getQuotesByDate(today)).data,
              staleTime: 0,
              retry: false,
            });
            if (opening.current !== id) return;
            const destination = getWritingNotificationDestination(
              quotes.myQuotes,
              today
            );
            navigate(destination.path, { state: destination.state });
          } catch {
            if (opening.current === id) {
              setNavigationError("오늘의 명언을 확인하지 못했어요.");
            }
          }
          break;
        }
        case "TAG":
        case "TAG_ACCEPTED":
          navigate(getNotificationFeedPath(notification.quoteDate), {
            state: { returnTo: "/notification", backToPrevious: true },
          });
          break;
        case "TAG_REQUEST": {
          const date = getNotificationQuoteDate(notification.quoteDate);
          if (!date || notification.targetId === null) {
            navigate("/home", { state: { returnTo: "/notification" } });
            break;
          }
          navigate("/fix", {
            state: {
              returnTo: "/notification",
              date,
              quoteId: notification.targetId,
              requestedNickname: notification.senderName,
            },
          });
          break;
        }
      }
    } finally {
      if (opening.current === id) {
        opening.current = null;
        setOpeningId(null);
      }
    }
  };

  return (
    <>
      <PageTitle title="알림" />
      <ToastModal
        text={navigationError}
        isVisible={Boolean(navigationError)}
        errorMessage={isNotificationsError || isUnreadCountError ? "알림을 불러오지 못했어요." : ""}
        onClose={() => setNavigationError("")}
      />
      <S.Container>
        <Header
          showBackBtn={false}
          showXBtn={true}
          title="알림"
          backgroundColor="secondary"
          onClickXBtn={handleClose}
        />
        <NotificationFilterTabs
          selectedFilter={selectedFilter}
          onChangeFilter={setSelectedFilter}
        />
        {isNotificationsPending && (
          <S.Message>
            <Spinner inline tone="primary" label="알림을 불러오는 중이에요" />
          </S.Message>
        )}
        {notifications !== undefined &&
          (sortedNotifications.length > 0 || !isNotificationsError) && (
            <NotificationList
              notifications={sortedNotifications}
              openingId={openingId}
              onNotificationClick={handleNotificationClick}
            />
          )}
      </S.Container>
    </>
  );
}
