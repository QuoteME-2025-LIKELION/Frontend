import type { GroupJoinRequest, GroupJoinRequestSent } from "@/api/groupApi";
import type { MockGroupJoinRequest } from "@/types/mock.type";

import { MOCK_PROFILE_IMAGE } from "./profile";

export const mockGroups = [
  {
    id: 1,
    name: "퇴근 후 한 줄",
    motto: "오늘도 한 줄씩",
    memberCount: 3,
    leaderNickname: "해원",
    members: [
      {
        id: 1,
        nickname: "해원",
        role: "LEADER",
        introduction: "평범한 날의 한 줄을 남겨요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 2,
        nickname: "윤슬",
        role: "MEMBER",
        introduction: "산책길에 떠오른 생각을 적어요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 3,
        nickname: "서하",
        role: "MEMBER",
        introduction: "동네에서 만난 풍경을 적어요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
    ],
  },
  {
    id: 2,
    name: "주말 독서 모임",
    motto: "읽은 이야기를 나눠요",
    memberCount: 4,
    leaderNickname: "윤슬",
    members: [
      {
        id: 1,
        nickname: "해원",
        role: "MEMBER",
        introduction: "평범한 날의 한 줄을 남겨요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 2,
        nickname: "윤슬",
        role: "LEADER",
        introduction: "산책길에 떠오른 생각을 적어요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 4,
        nickname: "여울",
        role: "MEMBER",
        introduction: "주말에는 책을 읽고 기록해요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 5,
        nickname: "지안",
        role: "MEMBER",
        introduction: "일하다 떠오른 생각을 모아요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
    ],
  },
  {
    id: 3,
    name: "문장 수집 모임",
    motto: "꽉 찬 마음으로",
    memberCount: 5,
    leaderNickname: "해원",
    members: [
      {
        id: 1,
        nickname: "해원",
        role: "LEADER",
        introduction: "평범한 날의 한 줄을 남겨요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 2,
        nickname: "윤슬",
        role: "MEMBER",
        introduction: "산책길에 떠오른 생각을 적어요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 3,
        nickname: "서하",
        role: "MEMBER",
        introduction: "동네에서 만난 풍경을 적어요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 4,
        nickname: "여울",
        role: "MEMBER",
        introduction: "주말에는 책을 읽고 기록해요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
      {
        id: 5,
        nickname: "지안",
        role: "MEMBER",
        introduction: "일하다 떠오른 생각을 모아요.",
        profileImage: MOCK_PROFILE_IMAGE,
      },
    ],
  },
];

export const friendsListGroupMemberById = {
  2: true,
  6: false,
  7: false,
};

export const searchableGroups = [
  {
    id: 20,
    name: "낮은 책장",
    motto: "같이 쓰는 오늘",
    memberCount: 3,
    leaderNickname: "이든",
  },
  {
    id: 21,
    name: "동네 책방",
    motto: "기록하는 사람들",
    memberCount: 4,
    leaderNickname: "나루",
  },
  {
    id: 22,
    name: "산책 기록",
    motto: "좋은 말을 모아요",
    memberCount: 2,
    leaderNickname: "소연",
  },
];

export const mockSentJoinRequests: GroupJoinRequestSent[] = [];

export const mockGroupJoinRequestsByGroupId: Record<
  number,
  MockGroupJoinRequest[]
> = {
  1: [
    {
      requestId: 5,
      requesterId: 10,
      requesterNickname: "유하",
      requesterProfileImage: MOCK_PROFILE_IMAGE,
      createdAt: "2025-11-07T10:00:00",
    },
  ],
  3: [
    {
      requestId: 6,
      requesterId: 11,
      requesterNickname: "시은",
      requesterProfileImage: MOCK_PROFILE_IMAGE,
      createdAt: "2025-11-07T10:10:00",
    },
  ],
};

export const mockGroupInvitations = [
  {
    requestId: 1,
    groupId: 2,
    groupName: "주말 독서 모임",
    inviterNickname: "윤슬",
    createdAt: "2025-11-07T10:00:00",
  },
  {
    requestId: 2,
    groupId: 3,
    groupName: "문장 수집 모임",
    inviterNickname: "이든",
    createdAt: "2025-11-07T10:05:00",
  },
];

export const portfolioInvitationRosters = {
  20: [6, 7, 2],
  22: [8, 6],
};

export const portfolioGroupInvitations = searchableGroups
  .filter((group) => Object.hasOwn(portfolioInvitationRosters, group.id))
  .map((group, index) => ({
    requestId: index + 1,
    groupId: group.id,
    groupName: group.name,
    inviterNickname: group.leaderNickname,
    createdAt: "2025-11-07T10:00:00",
  }));

export const nextSentJoinRequestId = 100;

export const mockSentInvitationsByGroupId: Record<number, GroupJoinRequest[]> =
  {
    1: [
      {
        requestId: 201,
        requesterId: 6,
        requesterNickname: "이든",
        requesterIntroduction: "읽고 오래 남은 문장을 모아요.",
        requesterProfileImage: MOCK_PROFILE_IMAGE,
      },
    ],
  };
