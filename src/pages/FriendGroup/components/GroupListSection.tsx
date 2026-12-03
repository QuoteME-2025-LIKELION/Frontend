import type { Group } from "@/types/group.type";

import * as S from "../FriendGroup.styles";

interface GroupListSectionProps {
  keyword: string;
  groups: Group[];
  searchGroups: Group[];
  myGroupIdSet: Set<number>;
  onCreateGroup: () => void;
  onOpenGroup: (groupId: number) => void;
  onJoinGroup: (groupId: number) => void;
  showManagementButtons?: boolean;
}

/**
 * 내 그룹 목록 또는 검색된 그룹 목록을 렌더링
 */
export default function GroupListSection({
  keyword,
  groups,
  searchGroups,
  myGroupIdSet,
  onCreateGroup,
  onOpenGroup,
  onJoinGroup,
  showManagementButtons = true,
}: GroupListSectionProps) {
  const visibleGroups = keyword ? searchGroups : groups;
  const emptyText = keyword
    ? "검색 결과가 없습니다."
    : "아직 참여 중인 그룹이 없어요";

  return (
    <S.Section>
      <S.Title>
        <div role="heading" aria-level={2}>
          {keyword ? "그룹" : "나의 그룹"}
        </div>
        {showManagementButtons && (
          <S.BtnBox>
            <button onClick={onCreateGroup}>그룹 만들기</button>
          </S.BtnBox>
        )}
      </S.Title>
      <S.GroupContainer>
        {visibleGroups.length > 0 ? (
          visibleGroups.map((group) => {
            const isMyGroup = myGroupIdSet.has(group.id);
            const memberCount = group.memberCount ?? group.members?.length;
            const handleClick = () =>
              isMyGroup || !keyword
                ? onOpenGroup(group.id)
                : onJoinGroup(group.id);

            return (
              <S.GroupBox
                key={group.id}
                type="button"
                aria-label={memberCount === undefined
                  ? group.name || "그룹"
                  : `${group.name || "그룹"}, 멤버 ${memberCount}명`}
                onClick={handleClick}
              >
                <S.GroupName>{group.name}</S.GroupName>
                <S.GroupCount>{group.memberCount}</S.GroupCount>
              </S.GroupBox>
            );
          })
        ) : (
          <S.EmptyBox>
            <S.EmptyTitle>{emptyText}</S.EmptyTitle>
            {!keyword && (
              <S.EmptyDescription>들어갈 그룹을 검색하거나 직접 만들어보세요</S.EmptyDescription>
            )}
          </S.EmptyBox>
        )}
      </S.GroupContainer>
    </S.Section>
  );
}
