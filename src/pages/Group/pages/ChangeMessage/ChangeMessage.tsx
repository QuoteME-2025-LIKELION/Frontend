import axios from "axios";
import { useEffect, useId, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import ToastModal from "@/components/ToastModal/ToastModal";
import {
  useGroupQuery,
  useUpdateGroupMottoMutation,
} from "@/hooks/queries/useGroupQueries";
import { codePointInputProps, countCodePoints } from "@/utils/codePoint";

import * as S from "./ChangeMessage.styles";

export default function ChangeMessage() {
  const messageMetaId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const fromGroup = useRef(location.state?.backToPrevious === true);
  const leaving = useRef(false);
  const saving = useRef(false);
  const mounted = useRef(false);
  const hasPushedHistoryGuard = useRef(false);
  const successNavigationTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const [draftMessage, setDraftMessage] = useState<string | null>(null);
  const { groupId } = useParams();
  const isValidGroupId = Boolean(groupId && !isNaN(Number(groupId)));
  const { data: groupData, error: groupError } = useGroupQuery(
    isValidGroupId ? groupId : undefined
  );
  const { mutateAsync: updateGroupMotto, isPending } =
    useUpdateGroupMottoMutation();

  const [showErrorToast, setShowErrorToast] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [isMessageFocused, setIsMessageFocused] = useState(false);
  const [hasStartedEditing, setHasStartedEditing] = useState(false);
  const [allowNavigation, setAllowNavigation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const message = draftMessage ?? groupData?.motto ?? "";
  const shouldConfirmExit = hasStartedEditing || draftMessage !== null;

  // groupId 유효성 검사
  useEffect(() => {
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

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (successNavigationTimer.current) {
        clearTimeout(successNavigationTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    const currentPath = `${location.pathname}${location.search}${location.hash}`;

    if (!shouldConfirmExit || allowNavigation) {
      return;
    }

    if (!hasPushedHistoryGuard.current) {
      window.history.pushState({ changeMessageGuard: true }, "", currentPath);
      hasPushedHistoryGuard.current = true;
    }

    const handlePopState = () => {
      if (leaving.current) return;
      if (!saving.current) setShowExitModal(true);
      window.history.pushState({ changeMessageGuard: true }, "", currentPath);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [
    allowNavigation,
    location.hash,
    location.pathname,
    location.search,
    shouldConfirmExit,
  ]);

  const returnToGroup = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (fromGroup.current) navigate(hasPushedHistoryGuard.current ? -2 : -1);
    else navigate(`/group/${groupId}`, { replace: true });
  };

  const handleSave = async () => {
    if (!groupId || !groupData || saving.current || leaving.current) return;
    const newMotto = message.trim();

    if (countCodePoints(newMotto) > 20) {
      setErrorMessage("메시지는 20자 이내로 입력해 주세요.");
      setShowErrorToast(true);
      return;
    }
    saving.current = true;
    try {
      await updateGroupMotto({ groupId, motto: newMotto });
      if (!mounted.current) return;
      setAllowNavigation(true);
      setShowSuccessToast(true);
      successNavigationTimer.current = setTimeout(() => {
        returnToGroup();
      }, 1500);
    } catch (err) {
      if (!mounted.current) return;
      console.error("그룹 메시지 변경 오류:", err);
      setErrorMessage("그룹 메시지 변경에 실패했습니다.");
      setShowErrorToast(true);
    } finally {
      saving.current = false;
    }
  };

  const handleClose = () => {
    if (saving.current) return;
    if (showSuccessToast || allowNavigation) {
      returnToGroup();
      return;
    }
    if (shouldConfirmExit) {
      setShowExitModal(true);
      return;
    }
    returnToGroup();
  };

  const handleExitModalClose = () => {
    setShowExitModal(false);
  };

  const handleExitConfirm = () => {
    setAllowNavigation(true);
    returnToGroup();
  };

  return (
    <>
      <PageTitle title="그룹 메시지 변경" />
      <S.Container>
        {showErrorToast && (
          <ToastModal
            isVisible={showErrorToast}
            onClose={() => setShowErrorToast(false)}
            text={errorMessage}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {showSuccessToast && (
          <ToastModal
            isVisible={showSuccessToast}
            onClose={() => setShowSuccessToast(false)}
            text="그룹 메시지가 저장되었습니다."
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {showExitModal && (
          <ConfirmModal
            question=""
            lines={["저장하지 않고 나가시겠어요?"]}
            description="작성한 글은 저장되지 않습니다."
            cancelText="돌아가기"
            confirmText="나가기"
            confirmColor="danger"
            variant="card"
            onClose={handleExitModalClose}
            onConfirm={handleExitConfirm}
          />
        )}
        <Header
          showBackBtn={false}
          showXBtn={true}
          title="그룹 메시지 수정"
          backgroundColor="secondary"
          onClickXBtn={handleClose}
        />
        <S.Content>
          <S.MessageField $isFocused={isMessageFocused}>
            <S.QuoteMark aria-hidden="true">“</S.QuoteMark>
            <S.MessageInput
              $isFocused={isMessageFocused}
              aria-label="그룹 메시지"
              aria-describedby={isMessageFocused ? messageMetaId : undefined}
              placeholder="어떤 이야기를 나눌까요?"
              name="message"
              value={message}
              disabled={!groupData || isPending || allowNavigation}
              {...codePointInputProps((value) => {
                setDraftMessage(value);
                setHasStartedEditing(true);
              }, 20)}
              onFocus={() => setIsMessageFocused(true)}
              onBlur={() => setIsMessageFocused(false)}
            />
            <S.QuoteMark aria-hidden="true">”</S.QuoteMark>
          </S.MessageField>
          {isMessageFocused && (
            <S.Desc id={messageMetaId}>{countCodePoints(message)}자/20자</S.Desc>
          )}
        </S.Content>
        <S.BottomActionBar>
          <S.ActionButton
            type="button"
            disabled={!groupData || isPending || allowNavigation}
            onClick={handleSave}
          >
            {isPending ? "저장 중…" : "저장하기"}
          </S.ActionButton>
        </S.BottomActionBar>
      </S.Container>
    </>
  );
}
