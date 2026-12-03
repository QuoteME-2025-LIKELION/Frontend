import type { ReactNode } from "react";

import type { Friend } from "@/types/friend.type";

import * as S from "./UserListItem.styles";

interface UserListItemProps {
  friend: Friend;
  actionMenu?: ReactNode;
  isSelectable?: boolean; // true면 선택 가능 - 배경색 바뀔 수 있음
  isSelected?: boolean;
  onSelect?: () => void;
  actionButton?: {
    // 우측 버튼 정보
    type: "delete" | "add" | "invite"; // 버튼 종류
    disabled?: boolean;
    text: string; // 버튼에 표시될 텍스트 (삭제, 추가, 초대)
    onClick: () => void; // 버튼 클릭 시 실행될 함수
  };
}

// 친구·그룹 화면의 회원 정보와 선택 가능한 행 동작을 표시한다.
export default function UserListItem({
  friend,
  isSelectable = false,
  isSelected = false,
  onSelect,
  actionButton,
  actionMenu,
}: UserListItemProps) {
  const { nickname, introduction, profileImage } = friend;
  const handleClick = isSelectable ? onSelect : undefined;

  let actionButtonElement = null;

  if (actionButton && !isSelectable) {
    const { type, text, onClick, disabled = false } = actionButton;
    const ButtonComponent =
      type === "delete"
        ? S.DeleteBtn
        : type === "add" || type === "invite"
          ? S.AddBtn
          : null;

    actionButtonElement = ButtonComponent ? (
      <ButtonComponent
        type="button"
        aria-label={`${nickname} ${text}`}
        disabled={disabled}
        onClick={onClick}
      >
        {text}
      </ButtonComponent>
    ) : null;
  }

  return (
    <S.Container
      onClick={handleClick}
      role={isSelectable ? "button" : undefined}
      tabIndex={isSelectable ? 0 : undefined}
      aria-pressed={isSelectable ? isSelected : undefined}
      onKeyDown={
        isSelectable
          ? (event) => {
              if (
                event.target !== event.currentTarget ||
                (event.key !== "Enter" && event.key !== " ")
              )
                return;
              event.preventDefault();
              if (!event.repeat) event.currentTarget.click();
            }
          : undefined
      }
      $isSelectable={isSelectable}
      $isSelected={isSelected}
    >
      {/* 프로필 이미지 없는 유저면 회색 배경으로 (추후 favicon으로 수정될 수 있음) */}
      {profileImage ? (
        <S.ProfileImg src={profileImage} alt={`${nickname} 프로필 이미지`} />
      ) : (
        <S.DefaultProfileImg />
      )}
      <S.UserBox>
        <S.Username>{nickname}</S.Username>
        <S.Intro>{introduction}</S.Intro>
      </S.UserBox>
      <S.BtnBox>{!isSelectable && actionMenu ? actionMenu : actionButtonElement}</S.BtnBox>
    </S.Container>
  );
}
