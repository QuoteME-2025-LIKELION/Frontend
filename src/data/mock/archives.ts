export const mockArchives = [
  {
    id: 1,
    content: "하루를 다 채우지 않아도 하루는 충분하다",
    originalContent:
      "돌아보면 마음에 남는 건 바쁜 하루 속의 조용했던 순간이다.",
    createDate: "2025-10-31",
    authorName: "윤슬",
    authorBirthYear: 1999,
    taggedMemberNames: ["서하", "여울"],
    tags: [
      { memberId: 3, nickname: "서하" },
      { memberId: 4, nickname: "여울" },
    ],
    isBookmarked: true,
    isLiked: false,
  },
  {
    id: 2,
    content: "오늘의 작은 용기는 내일의 습관이 된다",
    originalContent:
      "돌아보면 마음에 남는 건 바쁜 하루 속의 조용했던 순간이다.",
    createDate: "2025-11-07",
    authorName: "지안",
    authorBirthYear: 1999,
    taggedMemberNames: ["윤슬", "서하", "하람"],
    tags: [
      { memberId: 2, nickname: "윤슬" },
      { memberId: 3, nickname: "서하" },
      { memberId: 9, nickname: "하람" },
    ],
    isBookmarked: true,
    isLiked: true,
  },
  {
    id: 3,
    content: "오늘의 마음은 오늘 정리한다",
    originalContent: "오늘 있었던 일을 바탕으로 나만의 문장을 남겨두었습니다.",
    createDate: "2025-11-07",
    authorName: "여울",
    authorBirthYear: 1999,
    taggedMemberNames: ["윤슬"],
    tags: [{ memberId: 2, nickname: "윤슬" }],
    isBookmarked: false,
    isLiked: false,
  },
];

export const mockOwnArchives = [
  {
    id: 4,
    quoteId: 4,
    content: "오늘의 작은 용기는 내일의 습관이 된다",
    originalContent:
      "사용자가 적은 원문이 보이는 자리 미루던 일 하나를 끝냈더니 내일이 조금 가벼워졌다.",
    createDate: "2025-11-02",
    createdAt: "2025-11-02",
    authorName: "지안",
    authorNickname: "지안",
    authorBirthYear: 1999,
    taggedMemberNames: ["윤슬", "서하", "하람"],
    taggedMembers: ["윤슬", "서하", "하람"],
    isBookmarked: false,
    isLiked: true,
  },
];

export const mockLikedArchives = [
  {
    id: 5,
    quoteId: 5,
    content: "오늘의 작은 용기는 내일의 습관이 된다",
    originalContent:
      "돌아보면 마음에 남는 건 바쁜 하루 속의 조용했던 순간이다.",
    createDate: "2025-11-03",
    createdAt: "2025-11-03",
    authorName: "지안",
    authorNickname: "지안",
    authorBirthYear: 1999,
    taggedMemberNames: ["윤슬", "서하", "하람"],
    taggedMembers: ["윤슬", "서하", "하람"],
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
    authorName: "윤슬",
    authorNickname: "윤슬",
    authorBirthYear: 1999,
    taggedMemberNames: ["서하"],
    taggedMembers: ["서하"],
    isBookmarked: true,
    isLiked: false,
  },
];
