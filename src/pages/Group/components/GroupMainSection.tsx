import type { GroupJoinRequest } from "@/api/groupApi";
import UserListItem from "@/components/UserListItem/UserListItem";
import type { Friend } from "@/types/friend.type";
import type { Group } from "@/types/group.type";

import GroupRequestSection from "./GroupRequestSection";
import * as S from "../Group.styles";

interface GroupMainSectionProps {
  group?: Group;
  members: Friend[];
  joinRequests: GroupJoinRequest[];
  sentInvitations: GroupJoinRequest[];
  onCancelInvitation: (requestId: number) => void;
  pendingJoinRequestId?: number | null;
  isLeader: boolean;
  isMember: boolean;
  isRegularMember: boolean;
  myMemberId?: number;
  onEditMessage: () => void;
  onDeleteMember: (nickname: string, id: number) => void;
  onAcceptJoinRequest: (requestId: number) => void;
  onRejectJoinRequest: (requestId: number) => void;
  onInviteGroup: () => void;
  onQuitGroup: () => void;
  onDeleteGroup: () => void;
}

/**
 * 그룹 메시지, 그룹원 목록, 초대/탈퇴/삭제 액션을 렌더링
 */
export default function GroupMainSection({
  group,
  members,
  joinRequests,
  sentInvitations,
  onCancelInvitation,
  pendingJoinRequestId,
  isLeader,
  isMember,
  isRegularMember,
  myMemberId,
  onEditMessage,
  onDeleteMember,
  onAcceptJoinRequest,
  onRejectJoinRequest,
  onInviteGroup,
  onQuitGroup,
  onDeleteGroup,
}: GroupMainSectionProps) {
  const isGroupFull = members.length >= 5;

  return (
    <S.Main>
      <S.Section>
        <S.Title role="heading" aria-level={2}>
          그룹 메시지
        </S.Title>
        <S.MessageBox
          type="button"
          disabled={!isMember}
          aria-label={
            group?.motto
              ? `그룹 메시지 수정: ${group.motto}`
              : "그룹 메시지 입력"
          }
          onClick={onEditMessage}
        >
          <S.Quotation aria-hidden="true">“</S.Quotation>
          {group?.motto ? (
            <S.Text>{group.motto}</S.Text>
          ) : (
            <S.EmptyText>어떤 이야기를 나눌까요?</S.EmptyText>
          )}
          <S.Quotation aria-hidden="true">”</S.Quotation>
        </S.MessageBox>
      </S.Section>
      <S.Section>
        <S.Title role="heading" aria-level={2}>
          멤버
        </S.Title>
        {members.length > 0 ? (
          <S.MemberList>
            {members.map((friend) => (
              <UserListItem
                key={friend.id}
                friend={friend}
                actionButton={
                  isLeader && friend.id !== myMemberId
                    ? {
                        type: "delete",
                        text: "탈퇴",
                        onClick: () =>
                          onDeleteMember(friend.nickname, friend.id),
                      }
                    : undefined
                }
              />
            ))}
          </S.MemberList>
        ) : (
          <S.EmptyMemberBox>
            <strong>멤버가 없어요.</strong>
            <span>함께할 멤버를 초대해 보세요.</span>
          </S.EmptyMemberBox>
        )}
      </S.Section>
      {isLeader && (
        <GroupRequestSection
          invitations={sentInvitations}
          onCancel={onCancelInvitation}
          requests={joinRequests}
          pendingRequestId={pendingJoinRequestId}
          onAccept={onAcceptJoinRequest}
          onReject={onRejectJoinRequest}
        />
      )}
      <S.BtnBox>
        {isLeader && (
          <S.InviteButton
            type="button"
            $isDisabled={isGroupFull}
            onClick={onInviteGroup}
          >
            멤버 초대하기
          </S.InviteButton>
        )}
        {isLeader ? (
          <S.QuitBtn
            type="button"
            $hasTopBorder
            $isTopBorderDisabled={isGroupFull}
            onClick={onDeleteGroup}
          >
            그룹 해체하기
          </S.QuitBtn>
        ) : isRegularMember && (
          <S.QuitBtn type="button" onClick={onQuitGroup}>
            그룹 탈퇴하기
          </S.QuitBtn>
        )}
      </S.BtnBox>
    </S.Main>
  );
}
