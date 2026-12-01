import axios from "axios";
import { useCallback, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import Search from "@/components/Search/Search";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import {
  useAcceptFriendRequestMutation,
  useCancelFriendRequestMutation,
  useFriendRequestsQuery,
  useFriendSearchQuery,
  useFriendsQuery,
  useRejectFriendRequestMutation,
  useRequestFriendMutation,
} from "@/hooks/queries/useFriendQueries";
import {
  useAcceptGroupInvitationMutation,
  useCancelGroupJoinRequestMutation,
  useGroupInvitationsQuery,
  useGroupSentJoinRequestsQuery,
  useMyGroupsQuery,
  useRejectGroupInvitationMutation,
  useRequestJoinGroupMutation,
} from "@/hooks/queries/useGroupQueries";
import useDebounce from "@/hooks/ui/useDebounce";
import type { Friend } from "@/types/friend.type";
import type { Group } from "@/types/group.type";
import { getGroupInvitationErrorMessage } from "@/utils/groupInvitationError";
import {
  getGroupJoinRequestErrorMessage,
  GROUP_JOIN_REQUEST_PENDING_MESSAGE,
} from "@/utils/groupJoinRequestError";

import FriendListSection from "../components/FriendListSection";
import FriendRequestSection from "../components/FriendRequestSection";
import GroupInvitationSection from "../components/GroupInvitationSection";
import GroupListSection from "../components/GroupListSection";
import * as S from "../FriendGroup.styles";

const isValidFriend = (data: unknown): data is Friend => {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const friend = data as Partial<Friend>;
  return typeof friend.id === "number" && typeof friend.nickname === "string";
};

const isValidGroup = (data: unknown): data is Group => {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const group = data as Partial<Group>;
  return typeof group.id === "number" && typeof group.name === "string";
};

export default function FriendGroupAdd() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [rejectionTarget, setRejectionTarget] = useState<{
    kind: "friend" | "group";
    requestId: number;
    name: string;
  } | null>(null);
  const [cancellationTarget, setCancellationTarget] = useState<{
    kind: "friend" | "group";
    id: number;
    name: string;
  } | null>(null);
  const rejectionLock = useRef(false);
  const cancellationLock = useRef(false);
  const [pendingCancellationId, setPendingCancellationId] = useState<
    number | null
  >(null);
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebounce<string>(keyword.trim(), 500);
  const [pendingFriendRequestId, setPendingFriendRequestId] = useState<
    number | null
  >(null);
  const [pendingGroupInvitationId, setPendingGroupInvitationId] = useState<
    number | null
  >(null);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [friendRequestTarget, setFriendRequestTarget] = useState<Friend | null>(
    null
  );
  const [groupJoinTarget, setGroupJoinTarget] = useState<Group | null>(null);
  const [showFriendRequestToast, setShowFriendRequestToast] = useState(false);
  const [showGroupJoinRequestToast, setShowGroupJoinRequestToast] =
    useState(false);
  const [responseToastMessage, setResponseToastMessage] = useState("");

  const { data: groups = [] } = useMyGroupsQuery();
  const { data: friends = [] } = useFriendsQuery();
  const { data: friendRequests = [] } = useFriendRequestsQuery(!keyword.trim());
  const { data: groupInvitations = [] } = useGroupInvitationsQuery(!keyword.trim());
  const { data: sentGroupRequests = [] } = useGroupSentJoinRequestsQuery();
  const {
    mutateAsync: cancelGroupJoinRequest,
    isPending: groupCancellationPending,
  } = useCancelGroupJoinRequestMutation();
  const groupCancellationLock = useRef(false);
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
  const { mutateAsync: cancelFriendRequest } = useCancelFriendRequestMutation();
  const { mutateAsync: requestFriend } = useRequestFriendMutation();
  const { mutateAsync: acceptFriendRequest } = useAcceptFriendRequestMutation();
  const { mutateAsync: rejectFriendRequest } = useRejectFriendRequestMutation();
  const { mutateAsync: acceptGroupInvitation } =
    useAcceptGroupInvitationMutation();
  const { mutateAsync: rejectGroupInvitation } =
    useRejectGroupInvitationMutation();
  const { mutateAsync: requestJoinGroup } = useRequestJoinGroupMutation();

  const groupsList = useMemo(() => groups.filter(isValidGroup), [groups]);
  const friendList = useMemo(() => friends.filter(isValidFriend), [friends]);
  const friendIdSet = useMemo(
    () => new Set(friendList.map((friend) => friend.id)),
    [friendList]
  );
  const myGroupIdSet = useMemo(
    () => new Set(groupsList.map((group) => group.id)),
    [groupsList]
  );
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

  const handleRequestFriend = useCallback(
    (nickname: string, userId: number) => {
      setFriendRequestTarget({ id: userId, nickname });
    },
    []
  );

  const handleConfirmFriendRequest = useCallback(async () => {
    if (!friendRequestTarget) {
      return;
    }

    try {
      await requestFriend(friendRequestTarget.id);
      setFriendRequestTarget(null);
      setShowFriendRequestToast(true);
    } catch (err) {
      console.error("친구 요청 처리 중 오류:", err);
      setFriendRequestTarget(null);
      setErrorMessage("친구 요청 전송에 실패했습니다.");
      setShowErrorToast(true);
    }
  }, [friendRequestTarget, requestFriend]);

  const handleOpenGroup = useCallback(
    (groupId: number) => {
      navigate(`/group/${groupId}`, { state: { backToPrevious: true } });
    },
    [navigate]
  );

  const handleJoinGroup = useCallback(
    (groupId: number) => {
      if (sentGroupRequests.some((request) => request.groupId === groupId)) {
        setResponseToastMessage(GROUP_JOIN_REQUEST_PENDING_MESSAGE);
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

  const handleCancelFriendRequest = useCallback(
    async (receiverId: number) => {
      if (cancellationLock.current) return;
      cancellationLock.current = true;
      setPendingCancellationId(receiverId);
      try {
        await cancelFriendRequest(receiverId);
        setResponseToastMessage("친구 요청을 취소했어요");
      } catch {
        setErrorMessage("친구 요청 취소에 실패했어요.");
        setShowErrorToast(true);
      } finally {
        cancellationLock.current = false;
        setPendingCancellationId(null);
      }
    },
    [cancelFriendRequest]
  );

  const handleCancelGroupJoinRequest = async (requestId: number) => {
    if (groupCancellationLock.current) return;
    groupCancellationLock.current = true;
    try {
      await cancelGroupJoinRequest(requestId);
      setResponseToastMessage("그룹 가입 신청을 취소했어요");
    } catch {
      setErrorMessage("그룹 가입 신청 취소에 실패했어요.");
      setShowErrorToast(true);
    } finally {
      groupCancellationLock.current = false;
    }
  };

  const handleAcceptFriendRequest = useCallback(
    async (requestId: number) => {
      setPendingFriendRequestId(requestId);

      try {
        await acceptFriendRequest(requestId);
        setResponseToastMessage("친구 신청을 승인했습니다.");
      } catch (err) {
        console.error("친구 요청 수락 처리 중 오류:", err);
        setErrorMessage("친구 요청 수락에 실패했습니다.");
        setShowErrorToast(true);
      } finally {
        setPendingFriendRequestId(null);
      }
    },
    [acceptFriendRequest]
  );

  const handleRejectFriendRequest = useCallback(
    async (requestId: number) => {
      setPendingFriendRequestId(requestId);

      try {
        await rejectFriendRequest(requestId);
        setResponseToastMessage("친구 신청을 거절했습니다.");
      } catch (err) {
        console.error("친구 요청 거절 처리 중 오류:", err);
        setErrorMessage("친구 요청 거절에 실패했습니다.");
        setShowErrorToast(true);
      } finally {
        setPendingFriendRequestId(null);
      }
    },
    [rejectFriendRequest]
  );

  const handleAcceptGroupInvitation = useCallback(
    async (requestId: number) => {
      setPendingGroupInvitationId(requestId);

      try {
        await acceptGroupInvitation(requestId);
        setResponseToastMessage("그룹 초대를 승인했습니다.");
      } catch (err) {
        console.error("그룹 초대 승인 처리 중 오류:", err);
        setErrorMessage(
          getGroupInvitationErrorMessage(
            axios.isAxiosError(err) ? err.response?.status : undefined,
            axios.isAxiosError(err) ? err.response?.data : undefined
          )
        );
        setShowErrorToast(true);
      } finally {
        setPendingGroupInvitationId(null);
      }
    },
    [acceptGroupInvitation]
  );

  const handleRejectGroupInvitation = useCallback(
    async (requestId: number) => {
      setPendingGroupInvitationId(requestId);

      try {
        await rejectGroupInvitation(requestId);
        setResponseToastMessage("그룹 초대를 거절했습니다.");
      } catch (err) {
        console.error("그룹 초대 거절 처리 중 오류:", err);
        setErrorMessage("그룹 초대 거절에 실패했습니다.");
        setShowErrorToast(true);
      } finally {
        setPendingGroupInvitationId(null);
      }
    },
    [rejectGroupInvitation]
  );

  const handleConfirmRejection = async () => {
    if (!rejectionTarget || rejectionLock.current) return;
    rejectionLock.current = true;
    try {
      if (rejectionTarget.kind === "friend") {
        await handleRejectFriendRequest(rejectionTarget.requestId);
      } else {
        await handleRejectGroupInvitation(rejectionTarget.requestId);
      }
    } finally {
      rejectionLock.current = false;
      setRejectionTarget(null);
    }
  };

  return (
    <>
      <PageTitle title="친구 및 그룹 추가" />
      {cancellationTarget && (
        <ConfirmModal
          question=""
          lines={[
            cancellationTarget.kind === "friend"
              ? `${cancellationTarget.name}님에게 보낸`
              : `${cancellationTarget.name} 그룹에 보낸`,
            cancellationTarget.kind === "friend"
              ? "친구 요청을 취소하시겠어요?"
              : "가입 요청을 취소하시겠어요?",
          ]}
          cancelText="돌아가기"
          confirmText="요청 취소"
          confirmColor="danger"
          confirmDisabled={
            pendingCancellationId !== null || groupCancellationPending
          }
          onClose={() => setCancellationTarget(null)}
          onConfirm={() => {
            const { kind, id } = cancellationTarget;
            setCancellationTarget(null);
            void (kind === "friend"
              ? handleCancelFriendRequest(id)
              : handleCancelGroupJoinRequest(id));
          }}
          variant="card"
        />
      )}
      {rejectionTarget && (
        <ConfirmModal
          question=""
          lines={[
            rejectionTarget.kind === "friend"
              ? `${rejectionTarget.name}님의 친구 요청을`
              : `${rejectionTarget.name} 그룹의 초대를`,
            "거절하시겠어요?",
          ]}
          cancelText="취소"
          confirmText="거절"
          confirmColor="danger"
          confirmDisabled={
            pendingFriendRequestId !== null || pendingGroupInvitationId !== null
          }
          onClose={() => {
            if (!rejectionLock.current) setRejectionTarget(null);
          }}
          onConfirm={() => {
            void handleConfirmRejection();
          }}
          variant="card"
        />
      )}
      <S.Container>
        {friendRequestTarget && (
          <ConfirmModal
            question=""
            lines={[
              `${friendRequestTarget.nickname}님에게 친구 신청을`,
              "보내시겠어요?",
            ]}
            onClose={() => setFriendRequestTarget(null)}
            onConfirm={handleConfirmFriendRequest}
            showOverlay={true}
            cancelText="돌아가기"
            confirmText="보내기"
            confirmColor="primary"
            variant="card"
          />
        )}
        {groupJoinTarget && (
          <ConfirmModal
            question=""
            lines={[
              `${groupJoinTarget.name} 그룹에`,
              "가입 요청을 보내시겠어요?",
            ]}
            onClose={() => setGroupJoinTarget(null)}
            onConfirm={handleConfirmGroupJoin}
            showOverlay={true}
            cancelText="돌아가기"
            confirmText="보내기"
            confirmColor="primary"
            variant="card"
          />
        )}
        {showFriendRequestToast && (
          <ToastModal
            text="친구 신청을 보냈습니다."
            isVisible={showFriendRequestToast}
            onClose={() => setShowFriendRequestToast(false)}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {showGroupJoinRequestToast && (
          <ToastModal
            text="가입 요청을 보냈습니다."
            isVisible={showGroupJoinRequestToast}
            onClose={() => setShowGroupJoinRequestToast(false)}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {responseToastMessage && (
          <ToastModal
            text={responseToastMessage}
            isVisible={Boolean(responseToastMessage)}
            onClose={() => setResponseToastMessage("")}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {showErrorToast && (
          <ToastModal
            isVisible={showErrorToast}
            onClose={() => setShowErrorToast(false)}
            text={errorMessage}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        <Header
          showBackBtn={true}
          showXBtn={false}
          title="친구 및 그룹 추가"
          backgroundColor="secondary"
          onClickBackBtn={() => {
            if (state?.backToPrevious === true) navigate(-1);
            else navigate("/friend-group", { replace: true });
          }}
        />
        <ToastModal
          errorMessage={showSearchError ? "검색 결과를 불러오지 못했어요." : ""}
          showOverlay={false}
        />
        <S.Content>
          <Search
            label="추가할 친구 및 가입할 그룹 검색"
            placeholder="검색어를 입력해 주세요"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onClear={() => setKeyword("")}
          />
          {showSearchSpinner ? (
            <Spinner inline tone="primary" label="검색 결과를 불러오는 중이에요" />
          ) : searchFailed ? null : searchTerm ? (
            <>
              <GroupListSection
                keyword={searchTerm}
                groups={[]}
                searchGroups={searchResultGroups}
                myGroupIdSet={myGroupIdSet}
                onCreateGroup={() => navigate("/create-group")}
                onOpenGroup={handleOpenGroup}
                onJoinGroup={handleJoinGroup}
                showManagementButtons={false}
              />
              <FriendListSection
                keyword={searchTerm}
                friends={[]}
                searchMembers={searchResultMembers}
                friendIdSet={friendIdSet}
                onDeleteFriend={() => undefined}
                onAddFriend={handleRequestFriend}
                hideExistingFriendAction
              />
            </>
          ) : (
            <>
              <S.AddGuideText>
                닉네임이나 그룹 이름을 검색하여
                <br />
                친구를 추가하거나 그룹에 가입해 보세요.
              </S.AddGuideText>
              <GroupInvitationSection
                invitations={groupInvitations}
                sentRequests={sentGroupRequests}
                cancelPending={groupCancellationPending}
                onCancel={(requestId) => {
                  const request = sentGroupRequests.find(
                    (item) => item.requestId === requestId
                  );
                  if (request)
                    setCancellationTarget({
                      kind: "group",
                      id: requestId,
                      name: request.groupName,
                    });
                }}
                pendingInvitationId={pendingGroupInvitationId}
                onAccept={handleAcceptGroupInvitation}
                onReject={(requestId) => {
                  const invitation = groupInvitations.find(
                    (item) => item.requestId === requestId
                  );
                  if (invitation)
                    setRejectionTarget({
                      kind: "group",
                      requestId,
                      name: invitation.groupName,
                    });
                }}
              />
              <FriendRequestSection
                requests={friendRequests}
                pendingRequestId={pendingFriendRequestId}
                pendingCancellationId={pendingCancellationId}
                onCancel={(receiverId) => {
                  const request = friendRequests.find(
                    (item) =>
                      item.direction === "SENT" &&
                      item.receiverId === receiverId
                  );
                  if (request)
                    setCancellationTarget({
                      kind: "friend",
                      id: receiverId,
                      name: request.receiverNickname ?? "사용자",
                    });
                }}
                onAccept={handleAcceptFriendRequest}
                onReject={(requestId) => {
                  const request = friendRequests.find(
                    (item) => item.requestId === requestId
                  );
                  if (request)
                    setRejectionTarget({
                      kind: "friend",
                      requestId,
                      name: request.senderNickname,
                    });
                }}
              />
            </>
          )}
        </S.Content>
      </S.Container>
    </>
  );
}
