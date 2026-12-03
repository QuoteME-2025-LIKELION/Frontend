import { http, HttpResponse } from "msw";

import { isPortfolio } from "@/demo/mode";
import type { MockNotification } from "@/types/mock.type";

import { mockGroupInvitations, mockState } from "../state";

const readDemoNotifications = new Set<number>();

function getNotifications() {
  if (!isPortfolio) return mockState.mockNotifications;

  const now = Date.now();
  const recentTime = (minutesAgo: number) =>
    new Date(now - minutesAgo * 60_000).toISOString();
  const pendingInvitations = mockGroupInvitations.map<MockNotification>(
    (invitation) => {
      const date = recentTime(30 + (invitation.requestId % 4) * 25);
      return {
        id: 100 + invitation.requestId * 2,
        category: "GROUP",
        type: "GROUP_INVITE",
        message: `${invitation.groupName} 그룹에서 초대가 왔어요.`,
        senderName: invitation.inviterNickname,
        targetId: invitation.groupId,
        referenceId: invitation.requestId,
        isRead: false,
        createDate: date,
        createdAt: date,
      };
    }
  );
  const pendingFriendRequests = mockState.mockFriendRequests
    .filter((request) => request.direction === "RECEIVED")
    .map<MockNotification>((request) => {
      const date = recentTime(12 + (request.requestId % 4) * 15);
      return {
        id: 101 + request.requestId * 2,
        category: "FRIEND",
        type: "FRIEND_REQUEST",
        message: `${request.senderNickname}님이 친구 요청을 보냈어요.`,
        senderName: request.senderNickname,
        targetId: request.senderId,
        referenceId: request.requestId,
        isRead: false,
        createDate: date,
        createdAt: date,
      };
    });

  const reminders = mockState.mockNotifications
    .filter((item) => item.type === "POKE" || item.type === "QUOTE_REMINDER")
    .map((item) => {
      const date = recentTime(item.type === "POKE" ? 1_260 : 5);
      return { ...item, createDate: date, createdAt: date };
    });

  return [...pendingInvitations, ...pendingFriendRequests, ...reminders].map(
    (item) => ({
      ...item,
      isRead: item.isRead || readDemoNotifications.has(item.id),
    })
  );
}

export const notificationsHandlers = [
  // ==========================================
  // 9. 알림 (Notifications)
  // ==========================================
  http.get("/api/notifications", ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get("category");
    const notifications = getNotifications();
    return HttpResponse.json(
      category
        ? notifications.filter(
            (notification) =>
              notification.type === category ||
              notification.category === category
          )
        : notifications
    );
  }),
  http.get("/api/notifications/unread-count", () => {
    return HttpResponse.json({
      count: getNotifications().filter((notification) => !notification.isRead)
        .length,
    });
  }),
  http.patch("/api/notifications/:id/read", ({ params }) => {
    const notificationId = Number(params.id);
    const targetNotification = getNotifications().find(
      (notification) => notification.id === notificationId
    );
    if (!targetNotification) {
      return new HttpResponse(null, { status: 404 });
    }
    if (isPortfolio) {
      readDemoNotifications.add(notificationId);
      return new HttpResponse(null, { status: 200 });
    }

    mockState.mockNotifications = mockState.mockNotifications.map(
      (notification) =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification
    );
    return new HttpResponse(null, { status: 200 });
  }),
  http.get("/api/notifications/settings", () => {
    return HttpResponse.json(mockState.mockNotificationSettings);
  }),
  http.put("/api/notifications/settings", async ({ request }) => {
    const body = (await request.json()) as Partial<
      typeof mockState.mockNotificationSettings
    >;
    mockState.mockNotificationSettings = {
      ...mockState.mockNotificationSettings,
      ...body,
    };
    return HttpResponse.json(mockState.mockNotificationSettings);
  }),
];
