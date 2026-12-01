import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import Search from "@/components/Search/Search";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import {
  useDeleteFriendMutation,
  useFriendSearchQuery,
  useFriendsQuery,
  useRequestFriendMutation,
} from "@/hooks/queries/useFriendQueries";
import {
  useGroupSentJoinRequestsQuery,
  useMyGroupsQuery,
  useRequestJoinGroupMutation,
} from "@/hooks/queries/useGroupQueries";
import useDebounce from "@/hooks/ui/useDebounce";
import useAuthStore from "@/stores/useAuthStore";
import { useModerationPreviewStore } from "@/stores/useModerationPreviewStore";
import theme from "@/styles/theme";
import type { Friend } from "@/types/friend.type";
import type { Group } from "@/types/group.type";
import {
  getGroupJoinRequestErrorMessage,
  GROUP_JOIN_REQUEST_PENDING_MESSAGE,
} from "@/utils/groupJoinRequestError";

import FriendGroupModals, {
  type FriendActionTarget,
} from "./components/FriendGroupModals";
import FriendListSection from "./components/FriendListSection";
import GroupListSection from "./components/GroupListSection";
import * as S from "./FriendGroup.styles";

// 유효한 친구 객체인지 확인하는 타입 가드 함수
const isValidFriend = (data: unknown): data is Friend => {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const friend = data as Partial<Friend>;
  return typeof friend.id === "number" && typeof friend.nickname === "string";
};

// 유효한 그룹 객체인지 확인하는 타입 가드 함수
const isValidGroup = (data: unknown): data is Group => {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const group = data as Partial<Group>;
  return typeof group.id === "number" && typeof group.name === "string";
};

type FriendGroupLocationState = {
  toastMessage?: string;
  backToPrevious?: boolean;
} | null;

export default function FriendGroup() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialLocationState = location.state as FriendGroupLocationState;

  const [blockTarget, setBlockTarget] = useState<Friend | null>(null);
  const session = useAuthStore((state) => state.sessionVersion);
  const blockMember = useModerationPreviewStore((state) => state.blockMember);

  // 검색 관련 상태
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebounce<string>(keyword.trim(), 500); // 디바운스된 키워드로 사용

  const [deleteTarget, setDeleteTarget] = useState<FriendActionTarget | null>(
    null
  );
  const [deletedFriendName, setDeletedFriendName] = useState("");
  const [showDeleteToast, setShowDeleteToast] = useState(false);

  const [addTarget, setAddTarget] = useState<FriendActionTarget | null>(null);
  const [showAddToast, setShowAddToast] = useState(false);

  const [groupJoinTarget, setGroupJoinTarget] = useState<Group | null>(null);
  const [showGroupJoinRequestToast, setShowGroupJoinRequestToast] =
    useState(false);

  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [routeToastMessage, setRouteToastMessage] = useState(
    initialLocationState?.toastMessage ?? ""
  );
  const friendsQuery = useFriendsQuery();
  const { data: sentGroupRequests } = useGroupSentJoinRequestsQuery();
  const groupsQuery = useMyGroupsQuery();
  const searchTerm = keyword.trim();
  const isCurrentSearch = Boolean(searchTerm) && searchTerm === debouncedKeyword;
  const {
    data: searchResult,
    isLoading: isSearchLoading,
    isError: isSearchError,
  } = useFriendSearchQuery(debouncedKeyword, isCurrentSearch);
  const showSearchSpinner =
    Boolean(searchTerm) && (!isCurrentSearch || isSearchLoading);
  const showSearchError = isCurrentSearch && isSearchError;
  const searchFailed = showSearchError && searchResult === undefined;
  const { mutateAsync: deleteFriend } = useDeleteFriendMutation();
  const { mutateAsync: requestFriend } = useRequestFriendMutation();
  const { mutateAsync: requestJoinGroup } = useRequestJoinGroupMutation();

  const friendList = useMemo(
    () => friendsQuery.data?.filter(isValidFriend) ?? [],
    [friendsQuery.data]
  );
  const groupsList = useMemo(
    () => groupsQuery.data?.filter(isValidGroup) ?? [],
    [groupsQuery.data]
  );
  const listError = friendsQuery.isError || groupsQuery.isError;
  const showListSpinner =
    !searchTerm && (friendsQuery.isLoading || groupsQuery.isLoading);
  const searchResultGroups = useMemo(
    () =>
      Array.isArray(searchResult?.groups)
        ? searchResult.groups.filter(isValidGroup)
        : [],
    [searchResult]
  );
  const searchResultMembers = useMemo(
    () =>
      Array.isArray(searchResult?.members)
        ? searchResult.members.filter(isValidFriend)
        : [],
    [searchResult]
  );

  // 현재 친구 ID 목록을 Set으로 만들어 빠른 조회
  const friendIdSet = useMemo(
    () => new Set(friendList.map((friend) => friend.id)),
    [friendList]
  );

  // 내가 속한 그룹 ID 목록을 Set으로 만들어 빠른 조회
  const myGroupIdSet = useMemo(
    () => new Set(groupsList.map((group) => group.id)),
    [groupsList]
  );

  useEffect(() => {
    const state = location.state as FriendGroupLocationState;

    if (!state?.toastMessage) {
      return;
    }

    navigate(location.pathname, {
      replace: true,
      state: { backToPrevious: state.backToPrevious },
    });
  }, [location.pathname, location.state, navigate]);

  const handleDeleteFriend = useCallback(
    (friendName: string, friendId: number) => {
      setDeleteTarget({ id: friendId, nickname: friendName });
    },
    []
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) {
      console.error("삭제할 친구 ID가 유효하지 않습니다.");
      return;
    }
    try {
      await deleteFriend(deleteTarget.id);
      setDeletedFriendName(deleteTarget.nickname);
      setDeleteTarget(null);
      setShowDeleteToast(true);
    } catch (err) {
      console.error("친구 삭제 처리 중 오류:", err);
      setDeleteTarget(null);
      setErrorMessage("친구 삭제에 실패했습니다.");
      setShowErrorToast(true);
    }
  }, [deleteFriend, deleteTarget]);

  const handleAddFriend = useCallback((userName: string, userId: number) => {
    setAddTarget({ id: userId, nickname: userName });
  }, []);

  const handleConfirmAdd = useCallback(async () => {
    if (!addTarget) {
      console.error("친구 요청을 보낼 사용자 ID가 유효하지 않습니다.");
      return;
    }
    try {
      await requestFriend(addTarget.id);

      setAddTarget(null);
      setShowAddToast(true);
    } catch (err) {
      console.error("친구 요청 처리 중 오류:", err);
      setAddTarget(null);
      setErrorMessage("친구 요청 전송에 실패했습니다.");
      setShowErrorToast(true);
      return;
    }
  }, [requestFriend, addTarget]);

  const handleJoinGroup = useCallback(
    (groupId: number) => {
      if (sentGroupRequests?.some((request) => request.groupId === groupId)) {
        setRouteToastMessage(GROUP_JOIN_REQUEST_PENDING_MESSAGE);
        return;
      }
      const target = searchResultGroups.find((group) => group.id === groupId);

      if (target) {
        setGroupJoinTarget(target);
      }
    },
    [searchResultGroups, sentGroupRequests]
  );

  const handleConfirmGroupJoin = useCallback(async () => {
    if (!groupJoinTarget) {
      console.error("가입 요청을 보낼 그룹 ID가 유효하지 않습니다.");
      return;
    }

    try {
      await requestJoinGroup(groupJoinTarget.id);
      setGroupJoinTarget(null);
      setShowGroupJoinRequestToast(true);
    } catch (err) {
      console.error("그룹 가입 요청 처리 중 오류:", err);
      setGroupJoinTarget(null);
      setErrorMessage(getGroupJoinRequestErrorMessage(err));
      setShowErrorToast(true);
    }
  }, [groupJoinTarget, requestJoinGroup]);

  return (
    <>
      {blockTarget && <ConfirmModal
        question={`${blockTarget.nickname}님을\n차단하시겠어요?`}
        description={"차단하면 친구 관계가 해제되며,\n차단 목록은 계정 관리에서 확인할 수 있습니다"}
        cancelText="돌아가기" confirmText="차단" confirmColor="danger"
        onClose={() => setBlockTarget(null)}
        onConfirm={() => {
          const blocked = blockMember(session, blockTarget);
          setBlockTarget(null);
          setRouteToastMessage(blocked ? "차단했어요." : "차단 기능을 준비 중이에요.");
        }}
      />}
      <PageTitle title="친구 및 그룹" />
      <S.Container>
        <FriendGroupModals
          deleteTarget={deleteTarget}
          addTarget={addTarget}
          groupJoinTarget={groupJoinTarget}
          showDeleteToast={showDeleteToast}
          deletedFriendName={deletedFriendName}
          showAddToast={showAddToast}
          showGroupJoinRequestToast={showGroupJoinRequestToast}
          showErrorToast={showErrorToast}
          errorMessage={errorMessage}
          onCloseDeleteModal={() => setDeleteTarget(null)}
          onConfirmDelete={handleConfirmDelete}
          onCloseAddModal={() => setAddTarget(null)}
          onConfirmAdd={handleConfirmAdd}
          onCloseGroupJoinModal={() => setGroupJoinTarget(null)}
          onConfirmGroupJoin={handleConfirmGroupJoin}
          onCloseDeleteToast={() => setShowDeleteToast(false)}
          onCloseAddToast={() => setShowAddToast(false)}
          onCloseGroupJoinRequestToast={() =>
            setShowGroupJoinRequestToast(false)
          }
          onCloseErrorToast={() => setShowErrorToast(false)}
        />
        {routeToastMessage && (
          <ToastModal
            text={routeToastMessage}
            isVisible={Boolean(routeToastMessage)}
            onClose={() => setRouteToastMessage("")}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        <Header
          showBackBtn={true}
          showXBtn={false}
          title="친구 및 그룹"
          backgroundColor="secondary"
          onClickBackBtn={() => {
            if (initialLocationState?.backToPrevious) navigate(-1);
            else navigate("/home", { replace: true });
          }}
          rightElement={
            <S.HeaderIconButton
              type="button"
              aria-label="친구 및 그룹 추가"
              onClick={() =>
                navigate("/friend-group/add", { state: { backToPrevious: true } })
              }
            >
              <svg
                aria-hidden="true"
                focusable="false"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M19 8V14M22 11H16M12.5 7C12.5 9.20914 10.7091 11 8.5 11C6.29086 11 4.5 9.20914 4.5 7C4.5 4.79086 6.29086 3 8.5 3C10.7091 3 12.5 4.79086 12.5 7Z"
                  stroke={theme.colors.black}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </S.HeaderIconButton>
          }
        />
        <ToastModal
          errorMessage={
            showSearchError
              ? "검색 결과를 불러오지 못했어요."
              : !searchTerm && listError
                ? "친구 및 그룹을 불러오지 못했어요."
                : ""
          }
          showOverlay={false}
        />
        <S.Content>
          <Search
            label="친구 및 그룹 검색"
            placeholder="검색어를 입력해 주세요"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onClear={() => {
              setKeyword("");
            }}
          />
          {showSearchSpinner || showListSpinner ? (
            <Spinner
              inline
              tone="primary"
              label={searchTerm ? "검색 결과를 불러오는 중이에요" : "친구 및 그룹을 불러오는 중이에요"}
            />
          ) : !searchFailed && (
            <>
              {(searchTerm || groupsQuery.data !== undefined) && (
                <GroupListSection
                  keyword={searchTerm}
                  groups={groupsList}
                  searchGroups={searchResultGroups}
                  myGroupIdSet={myGroupIdSet}
                  showManagementButtons={!searchTerm}
                  onCreateGroup={() => navigate("/create-group", { state: { backToPrevious: true } })}
                  onOpenGroup={(groupId) => navigate(`/group/${groupId}`, { state: { backToPrevious: true } })}
                  onJoinGroup={handleJoinGroup}
                />
              )}
              {(searchTerm || friendsQuery.data !== undefined) && (
                <FriendListSection
                  keyword={searchTerm}
                  friends={friendList}
                  searchMembers={searchResultMembers}
                  friendIdSet={friendIdSet}
                  onDeleteFriend={handleDeleteFriend}
                  onBlockFriend={setBlockTarget}
                  onAddFriend={handleAddFriend}
                />
              )}
            </>
          )}
        </S.Content>
      </S.Container>
    </>
  );
}
