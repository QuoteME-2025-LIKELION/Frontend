import type { QuoteTagRequest } from "@/api/quoteApi";
import type { QuoteTag } from "@/types/feed.type";
import type { Friend } from "@/types/friend.type";

// 친구와 기존 태그, 태그 요청자를 합치고 게시자 본인은 후보에서 제외한다.
export function getTagCandidates(
  friends: Friend[],
  tags: QuoteTag[],
  selfId?: number,
  requests: QuoteTagRequest[] = []
): Friend[] {
  const candidates = new Map(friends.map((friend) => [friend.id, friend]));
  for (const tag of tags) {
    candidates.set(tag.memberId, {
      ...candidates.get(tag.memberId),
      id: tag.memberId,
      nickname: tag.nickname,
      profileImage: tag.profileImage ?? undefined,
    });
  }
  for (const request of requests) {
    if (!candidates.has(request.requesterId)) {
      candidates.set(request.requesterId, {
        id: request.requesterId, nickname: request.requesterName,
      });
    }
  }
  const requesterIds = new Set(requests.map((request) => request.requesterId));
  return [...candidates.values()]
    .sort((a, b) => Number(requesterIds.has(b.id)) - Number(requesterIds.has(a.id)))
    .filter((member) => member.id !== selfId);
}

// 선택한 일반 태그가 수락된 친구 또는 이미 태그된 회원인지 확인한다.
export function hasInvalidTagSelection(
  selectedIds: number[], friends: Friend[], tags: QuoteTag[], selfId: number
) {
  const allowed = new Set(getTagCandidates(friends, tags, selfId).map((member) => member.id));
  return selectedIds.some((id) => !allowed.has(id));
}
