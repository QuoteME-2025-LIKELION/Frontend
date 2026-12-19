import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  notificationApi,
  type NotificationCategory,
  type NotificationSettings,
} from "@/api/notificationApi";
import type { Notification } from "@/types/notification.type";

const notificationListKey = ["notifications", "list"] as const;
export const notificationQueryKeys = {
  all: ["notifications"] as const,
  list: (category?: NotificationCategory) =>
    [...notificationListKey, category ?? "all"] as const,
  settings: () => [...notificationQueryKeys.all, "settings"] as const,
};

function notificationListOptions(category?: NotificationCategory) {
  return {
    queryKey: notificationQueryKeys.list(category),
    queryFn: () => notificationApi.getNotifications(category),
  };
}

export function useNotificationsQuery(category?: NotificationCategory) {
  return useQuery(notificationListOptions(category));
}

// 서버의 미읽음 합계에는 화면에서 제외한 알림도 포함되므로 전체 목록 캐시를 공유한다.
export function useUnreadNotificationCountQuery() {
  return useQuery({
    ...notificationListOptions(),
    select: (items) => ({
      count: items.filter(({ isRead }) => isRead === false).length,
    }),
  });
}

/**
 * 알림 설정 조회
 */
export function useNotificationSettingsQuery() {
  return useQuery({
    queryKey: notificationQueryKeys.settings(),
    queryFn: async () => {
      const res = await notificationApi.getSettings();
      return res.data;
    },
  });
}

/**
 * 특정 알림을 읽음 처리한 뒤 알림 목록 캐시를 갱신
 */
export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: number) =>
      notificationApi.markAsRead(notificationId),
    onSuccess: async (_, notificationId) => {
      const lists = { queryKey: notificationListKey };
      await queryClient.cancelQueries(lists);
      queryClient.setQueriesData<Notification[]>(lists, (items) =>
        items?.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item
        )
      );
      void queryClient.invalidateQueries(lists);
    },
  });
}

/**
 * 알림 설정 수정 후 설정 캐시 갱신
 */
export function useUpdateNotificationSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: NotificationSettings) =>
      notificationApi.updateSettings(payload),
    onSuccess: async ({ data }) => {
      const queryKey = notificationQueryKeys.settings();
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, data);
    },
  });
}
