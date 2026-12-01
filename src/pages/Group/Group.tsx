import axios from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import ToastModal from "@/components/ToastModal/ToastModal";
import {
  useAcceptGroupJoinRequestMutation,
  useDeleteGroupMutation,
  useCancelGroupInvitationMutation,
  useGroupSentInvitationsQuery,
  useGroupJoinRequestsQuery,
  useGroupQuery,
  useRejectGroupJoinRequestMutation,
  useRemoveGroupMemberMutation,
} from "@/hooks/queries/useGroupQueries";
import { useMyProfileQuery } from "@/hooks/queries/useProfileQueries";

import GroupActionModals, {
  type GroupActionConfirm,
  type GroupMemberActionTarget,
} from "./components/GroupActionModals";
import GroupMainSection from "./components/GroupMainSection";
import GroupSummaryCard from "./components/GroupSummaryCard";
import * as S from "./Group.styles";

// 그룹 상세를 조회하고 서버에서 확인한 구성원 권한에 따라 관리 동작을 제공한다.
export default function Group() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isValidGroupId = Boolean(groupId && !isNaN(Number(groupId)));
  const { data: groupData, error: groupError } = useGroupQuery(
    isValidGroupId ? groupId : undefined
  );
  const { data: myProfile } = useMyProfileQuery();
  const isMember =
    groupData?.members?.some((member) => member.id === myProfile?.id) ?? false;
  const joinRequestsQuery = useGroupJoinRequestsQuery(
    isMember ? groupId : undefined
  );
  const invitationsQuery = useGroupSentInvitationsQuery(
    isMember ? groupId : undefined
  );
  const joinRequests = useMemo(
    () => joinRequestsQuery.data ?? [],
    [joinRequestsQuery.data]
  );
  const sentInvitations = invitationsQuery.data ?? [];
  const managementQueries = [joinRequestsQuery, invitationsQuery];
  const isForbidden = (error: unknown) =>
    axios.isAxiosError(error) && error.response?.status === 403;
  const hasManagementError =
    isMember &&
    managementQueries.some((query) => query.isError && !isForbidden(query.error));
  // 그룹장 전용 API는 서버에서 로그인한 회원의 권한을 검사한다.
  const isLeader =
    isMember &&
    managementQueries.some(
      (query) =>
        query.isSuccess || (query.isRefetchError && !isForbidden(query.error))
    );
  const isRegularMember =
    isMember &&
    !isLeader &&
    managementQueries.every((query) => isForbidden(query.error));
  const { mutateAsync: cancelGroupInvitation } =
    useCancelGroupInvitationMutation();
  const { mutateAsync: removeGroupMember } = useRemoveGroupMemberMutation();
  const { mutateAsync: deleteGroup } = useDeleteGroupMutation();
  const { mutateAsync: acceptGroupJoinRequest } =
    useAcceptGroupJoinRequestMutation();
  const { mutateAsync: rejectGroupJoinRequest } =
    useRejectGroupJoinRequestMutation();

  const [deleteMemberTarget, setDeleteMemberTarget] =
    useState<GroupMemberActionTarget | null>(null);
  const [deletedMemberName, setDeletedMemberName] = useState("");
  const [showDeleteToast, setShowDeleteToast] = useState(false);

  const [groupActionConfirm, setGroupActionConfirm] =
    useState<GroupActionConfirm>(null);

  const [showFullGroupToast, setShowFullGroupToast] = useState(false);
  const [showJoinRequestToast, setShowJoinRequestToast] = useState(false);
  const [joinRequestToastMessage, setJoinRequestToastMessage] = useState("");
  const [pendingJoinRequestId, setPendingJoinRequestId] = useState<
    number | null
  >(null);

  const joinRequestInFlight = useRef(false);
  const [joinRequestRejection, setJoinRequestRejection] = useState<{
    requestId: number;
    nickname: string;
  } | null>(null);

  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const members = useMemo(() => groupData?.members ?? [], [groupData?.members]);
  const returnTo =
    location.state?.returnTo === "/notification"
      ? "/notification"
      : "/friend-group";

  useEffect(() => {
    // groupId 유효성 검사
    if (!isValidGroupId) {
      navigate("/not-found", { replace: true });
    }
  }, [isValidGroupId, navigate]);

  useEffect(() => {
    if (
      axios.isAxiosError(groupError) &&
      [404, 500].includes(groupError.response?.status ?? 0)
    ) {
      navigate("/not-found", { replace: true });
    }
  }, [groupError, navigate]);

  const handleDeleteMember = useCallback((userName: string, userId: number) => {
    setDeleteMemberTarget({ id: userId, nickname: userName });
  }, []);
  const handleConfirmDelete = useCallback(async () => {
    if (!deleteMemberTarget || !groupId) {
      console.error("삭제할 그룹원 또는 그룹 ID가 유효하지 않습니다.");
      return;
    }

    try {
      await removeGroupMember({ groupId, memberId: deleteMemberTarget.id });

      setDeletedMemberName(deleteMemberTarget.nickname);
      setDeleteMemberTarget(null);
      setShowDeleteToast(true);
    } catch (err) {
      console.error("그룹원 삭제 오류:", err);
      setDeleteMemberTarget(null);
      setErrorMessage("그룹원 삭제에 실패했습니다.");
      setShowErrorToast(true);
    }
  }, [deleteMemberTarget, groupId, removeGroupMember]);

  const handleCancelInvitation = useCallback(
    async (requestId: number) => {
      if (!groupId || joinRequestInFlight.current) return;
      joinRequestInFlight.current = true;
      setPendingJoinRequestId(requestId);
      try {
        await cancelGroupInvitation({ groupId, requestId });
        setJoinRequestToastMessage("그룹 초대를 취소했어요");
        setShowJoinRequestToast(true);
      } catch {
        setErrorMessage("그룹 초대 취소에 실패했어요.");
        setShowErrorToast(true);
      } finally {
        joinRequestInFlight.current = false;
        setPendingJoinRequestId(null);
      }
    },
    [groupId, cancelGroupInvitation]
  );

  const handleAcceptJoinRequest = useCallback(
    async (requestId: number) => {
      if (!groupId) {
        console.error("그룹 ID가 유효하지 않습니다.");
        return;
      }

      if (joinRequestInFlight.current) {
        return;
      }

      if (members.length >= 5) {
        setShowFullGroupToast(true);
        return;
      }

      const targetRequest = joinRequests.find(
        (request) => request.requestId === requestId
      );

      joinRequestInFlight.current = true;
      setPendingJoinRequestId(requestId);

      try {
        await acceptGroupJoinRequest({ groupId, requestId });
        setJoinRequestToastMessage(
          targetRequest
            ? `${targetRequest.requesterNickname}님을 그룹에 추가했습니다.`
            : "가입 요청을 수락했습니다."
        );
        setShowJoinRequestToast(true);
      } catch (err) {
        console.error("그룹 가입 요청 수락 처리 중 오류:", err);
        setErrorMessage("그룹 가입 요청 수락에 실패했습니다.");
        setShowErrorToast(true);
      } finally {
        joinRequestInFlight.current = false;
        setPendingJoinRequestId(null);
      }
    },
    [acceptGroupJoinRequest, groupId, joinRequests, members.length]
  );

  const handleRejectJoinRequest = useCallback(
    async (requestId: number) => {
      if (!groupId) {
        console.error("그룹 ID가 유효하지 않습니다.");
        return;
      }

      if (joinRequestInFlight.current) {
        return;
      }

      const targetRequest = joinRequests.find(
        (request) => request.requestId === requestId
      );

      joinRequestInFlight.current = true;
      setPendingJoinRequestId(requestId);

      try {
        await rejectGroupJoinRequest({ groupId, requestId });
        setJoinRequestToastMessage(
          targetRequest
            ? `${targetRequest.requesterNickname}님의 가입 요청을 거절했습니다.`
            : "가입 요청을 거절했습니다."
        );
        setShowJoinRequestToast(true);
      } catch (err) {
        console.error("그룹 가입 요청 거절 처리 중 오류:", err);
        setErrorMessage("그룹 가입 요청 거절에 실패했습니다.");
        setShowErrorToast(true);
      } finally {
        joinRequestInFlight.current = false;
        setPendingJoinRequestId(null);
      }
    },
    [groupId, joinRequests, rejectGroupJoinRequest]
  );

  const handleOpenRejectJoinRequest = useCallback(
    (requestId: number) => {
      if (joinRequestInFlight.current) return;
      const request = joinRequests.find((item) => item.requestId === requestId);
      if (request) {
        setJoinRequestRejection({
          requestId,
          nickname: request.requesterNickname,
        });
      }
    },
    [joinRequests]
  );

  const handleConfirmRejectJoinRequest = useCallback(async () => {
    if (!joinRequestRejection) return;
    await handleRejectJoinRequest(joinRequestRejection.requestId);
    setJoinRequestRejection(null);
  }, [joinRequestRejection, handleRejectJoinRequest]);

  const handleQuitGroup = useCallback(() => {
    setGroupActionConfirm("quit");
  }, []);
  const handleConfirmQuit = useCallback(async () => {
    try {
      const myId = myProfile?.id;

      if (myId == null || !groupId) {
        throw new Error("사용자 ID를 가져올 수 없습니다.");
      }

      await removeGroupMember({ groupId, memberId: myId });

      setGroupActionConfirm(null);
      navigate("/friend-group", {
        state: { toastMessage: "그룹에서 탈퇴하였습니다." },
      });
    } catch (err) {
      console.error("그룹 탈퇴 처리 중 오류:", err);
      setGroupActionConfirm(null);
      setErrorMessage("그룹 탈퇴에 실패했습니다.");
      setShowErrorToast(true);
    }
  }, [groupId, myProfile?.id, navigate, removeGroupMember]);

  const handleDeleteGroup = useCallback(() => {
    setGroupActionConfirm("delete");
  }, []);
  const handleInviteGroup = useCallback(() => {
    if (members.length >= 5) {
      setShowFullGroupToast(true);
      return;
    }

    navigate(`/group/${groupId}/invite`, { state: { backToPrevious: true } });
  }, [groupId, members.length, navigate]);

  const handleConfirmDeleteGroup = useCallback(async () => {
    if (!groupId) {
      console.error("삭제할 그룹 ID가 유효하지 않습니다.");
      setGroupActionConfirm(null);
      return;
    }

    try {
      await deleteGroup(groupId);
      setGroupActionConfirm(null);
      navigate("/friend-group", {
        state: { toastMessage: "그룹이 해체되었습니다." },
      });
    } catch (err) {
      console.error("그룹 삭제 처리 중 오류:", err);
      setGroupActionConfirm(null);
      setErrorMessage("그룹 삭제에 실패했습니다.");
      setShowErrorToast(true);
    }
  }, [deleteGroup, groupId, navigate]);
  return (
    <>
      <PageTitle title={groupData?.name || "그룹 상세"} />
      <ToastModal
        errorMessage={hasManagementError ? "그룹 관리 정보를 불러오지 못했어요." : ""}
      />
      {joinRequestRejection && (
        <ConfirmModal
          question=""
          lines={[
            `${joinRequestRejection.nickname}님의 가입 요청을`,
            "거절하시겠어요?",
          ]}
          cancelText="취소"
          confirmText={pendingJoinRequestId !== null ? "처리 중…" : "거절"}
          confirmColor="danger"
          busy={pendingJoinRequestId !== null}
          keepOpenOnConfirm
          onClose={() => {
            if (!joinRequestInFlight.current) setJoinRequestRejection(null);
          }}
          onConfirm={() => {
            void handleConfirmRejectJoinRequest();
          }}
          variant="card"
        />
      )}
      <S.Container>
        <GroupActionModals
          deleteMemberTarget={deleteMemberTarget}
          deletedMemberName={deletedMemberName}
          groupActionConfirm={groupActionConfirm}
          showDeleteToast={showDeleteToast}
          showJoinRequestToast={showJoinRequestToast}
          joinRequestToastMessage={joinRequestToastMessage}
          showFullGroupToast={showFullGroupToast}
          showErrorToast={showErrorToast}
          errorMessage={errorMessage}
          onCloseDeleteMember={() => setDeleteMemberTarget(null)}
          onConfirmDeleteMember={handleConfirmDelete}
          onCloseGroupAction={() => setGroupActionConfirm(null)}
          onConfirmQuitGroup={handleConfirmQuit}
          onConfirmDeleteGroup={handleConfirmDeleteGroup}
          onCloseDeleteToast={() => setShowDeleteToast(false)}
          onCloseJoinRequestToast={() => setShowJoinRequestToast(false)}
          onCloseFullGroupToast={() => setShowFullGroupToast(false)}
          onCloseErrorToast={() => setShowErrorToast(false)}
        />
        <Header
          showBackBtn={true}
          showXBtn={false}
          title=""
          backgroundColor="primary"
          onClickBackBtn={() => {
            if (location.state?.backToPrevious === true) navigate(-1);
            else navigate(returnTo, { replace: true });
          }}
        />
        <S.Content>
          <GroupSummaryCard group={groupData} />
          <GroupMainSection
            group={groupData}
            members={members}
            joinRequests={joinRequests}
            sentInvitations={sentInvitations}
            onCancelInvitation={handleCancelInvitation}
            pendingJoinRequestId={pendingJoinRequestId}
            isLeader={isLeader}
            isMember={isMember}
            isRegularMember={isRegularMember}
            myMemberId={myProfile?.id}
            onEditMessage={() =>
              navigate(`/group/${groupId}/change-message`, { state: { backToPrevious: true } })
            }
            onDeleteMember={handleDeleteMember}
            onAcceptJoinRequest={handleAcceptJoinRequest}
            onRejectJoinRequest={handleOpenRejectJoinRequest}
            onInviteGroup={handleInviteGroup}
            onQuitGroup={handleQuitGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        </S.Content>
      </S.Container>
    </>
  );
}
