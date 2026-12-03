import { MOCK_PROFILE_IMAGE } from "./profile";

export const mockMembersById = {
  2: {
    id: 2,
    nickname: "윤슬",
    introduction: "산책길에 떠오른 생각을 적어요.",
    profileImage: MOCK_PROFILE_IMAGE,
  },
  6: {
    id: 6,
    nickname: "이든",
    introduction: "읽고 오래 남은 문장을 모아요.",
    profileImage: MOCK_PROFILE_IMAGE,
  },
  7: {
    id: 7,
    nickname: "온유",
    introduction: "하루에 한 문장씩 남겨요.",
    profileImage: MOCK_PROFILE_IMAGE,
  },
  8: {
    id: 8,
    nickname: "소연",
    introduction: "잊기 아까운 대화를 적어요.",
    profileImage: MOCK_PROFILE_IMAGE,
  },
};

export const searchableFriends = [
  mockMembersById[6],
  mockMembersById[7],
  mockMembersById[8],
];

export const mockFriendRequestIds = [6, 7, 8];

export const mockFriendIds = [2, 6, 7];

export const nextFriendRequestId = 20;
