export const mockArchives = [
  {
    id: 1,
    content: "방귀 퀸 놈이 성낸다",
    originalContent:
      "사용자가 적은 원문이 보이는 자리 사용자가 적은 원문이 보이는 자리",
    createDate: "2025-10-31",
    authorName: "라라진",
    authorBirthYear: 1999,
    taggedMemberNames: ["말랑이", "몰랑이"],
    tags: [
      { memberId: 3, nickname: "말랑이" },
      { memberId: 4, nickname: "몰랑이" },
    ],
    isBookmarked: true,
    isLiked: false,
  },
  {
    id: 2,
    content: "방귀 뀐 놈이 성낸다",
    originalContent:
      "사용자가 적은 원문이 보이는 자리 사용자가 적은 원문이 보이는 자리",
    createDate: "2025-11-07",
    authorName: "닉네임",
    authorBirthYear: 1999,
    taggedMemberNames: ["라라진", "말랑이", "물렁이"],
    tags: [
      { memberId: 2, nickname: "라라진" },
      { memberId: 3, nickname: "말랑이" },
      { memberId: 9, nickname: "물렁이" },
    ],
    isBookmarked: true,
    isLiked: true,
  },
  {
    id: 3,
    content: "오늘의 마음은 오늘 정리한다",
    originalContent: "오늘 있었던 일을 바탕으로 나만의 문장을 남겨두었습니다.",
    createDate: "2025-11-07",
    authorName: "몰랑이",
    authorBirthYear: 1999,
    taggedMemberNames: ["라라진"],
    tags: [{ memberId: 2, nickname: "라라진" }],
    isBookmarked: false,
    isLiked: false,
  },
];

export const mockOwnArchives = [
  {
    id: 4,
    quoteId: 4,
    content: "방귀 뀐 놈이 성낸다",
    originalContent:
      "사용자가 적은 원문이 보이는 자리 사용자가 적은 원문이 보이는 자리사용자가 적은 원문이 보이는 자리",
    createDate: "2025-11-02",
    createdAt: "2025-11-02",
    authorName: "닉네임",
    authorNickname: "닉네임",
    authorBirthYear: 1999,
    taggedMemberNames: ["라라진", "말랑이", "물렁이"],
    taggedMembers: ["라라진", "말랑이", "물렁이"],
    isBookmarked: false,
    isLiked: true,
  },
];

export const mockLikedArchives = [
  {
    id: 5,
    quoteId: 5,
    content: "방귀 뀐 놈이 성낸다",
    originalContent:
      "사용자가 적은 원문이 보이는 자리 사용자가 적은 원문이 보이는 자리",
    createDate: "2025-11-03",
    createdAt: "2025-11-03",
    authorName: "닉네임",
    authorNickname: "닉네임",
    authorBirthYear: 1999,
    taggedMemberNames: ["라라진", "말랑이", "물렁이"],
    taggedMembers: ["라라진", "말랑이", "물렁이"],
    isBookmarked: true,
    isLiked: true,
  },
];

export const mockBookmarkedArchives = [
  {
    id: 6,
    quoteId: 6,
    content: "오늘의 마음은 오늘 정리한다",
    originalContent: "오늘 있었던 일을 바탕으로 나만의 문장을 남겨두었습니다.",
    createDate: "2025-11-04",
    createdAt: "2025-11-04",
    authorName: "라라진",
    authorNickname: "라라진",
    authorBirthYear: 1999,
    taggedMemberNames: ["말랑이"],
    taggedMembers: ["말랑이"],
    isBookmarked: true,
    isLiked: false,
  },
];
