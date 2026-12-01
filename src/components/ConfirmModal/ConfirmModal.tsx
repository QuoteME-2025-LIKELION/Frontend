import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import useModalDialog from "@/hooks/ui/useModalDialog";

import * as S from "./ConfirmModal.styles";

interface ConfirmModalProps {
  question: string;
  onClose: () => void;
  onConfirm: () => void;
  nickname?: string;
  nickname2?: string;
  question2?: string;
  showOverlay?: boolean;
  cancelText?: string;
  confirmText?: string;
  confirmColor?: "primary" | "danger";
  confirmDisabled?: boolean;
  busy?: boolean;
  keepOpenOnConfirm?: boolean;
  variant?: "default" | "card";
  description?: string;
  descriptionLines?: string[];
  lines?: string[];
}

// 확인·취소를 처리하며 저장 중에는 호출자가 열린 상태를 유지할 수 있다.
export default function ConfirmModal({
  question,
  onClose,
  onConfirm,
  nickname,
  nickname2,
  question2,
  showOverlay = true,
  cancelText = "취소",
  confirmText = "확인",
  confirmColor = "primary",
  confirmDisabled = false,
  busy = false,
  keepOpenOnConfirm = false,
  variant = "card",
  description,
  descriptionLines,
  lines,
}: ConfirmModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useModalDialog(true, {
    initialFocusRef: cancelRef,
    restoreFocusFallback: true,
  });
  const confirmRef = useRef<HTMLButtonElement>(null);
  const closingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const hasDescription = Boolean(description || descriptionLines?.length);

  useEffect(
    () => () => {
      if (closingTimer.current !== null) {
        clearTimeout(closingTimer.current);
        closingTimer.current = null;
      }
    },
    []
  );

  // 닫기 애니메이션을 마친 뒤 한 번만 확인 또는 취소 동작을 실행한다.
  const scheduleAction = (action: () => void) => {
    if (isClosing || closingTimer.current !== null) return;

    setIsClosing(true);
    closingTimer.current = setTimeout(() => {
      closingTimer.current = null;
      action();
    }, 300);
  };

  const handleClose = () => {
    if (!busy) scheduleAction(onClose);
  };
  const handleConfirm = () => {
    if (confirmDisabled || busy || isClosing || closingTimer.current !== null) {
      return;
    }
    if (keepOpenOnConfirm) onConfirm();
    else scheduleAction(onConfirm);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;

    const buttons = [cancelRef.current, confirmRef.current].filter(
      (button): button is HTMLButtonElement =>
        button !== null && !button.disabled
    );
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (!first || !last) return;

    const focused = document.activeElement;
    const isOutside = !dialogRef.current?.contains(focused);
    if (event.shiftKey && (focused === first || isOutside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (focused === last || isOutside)) {
      event.preventDefault();
      first.focus();
    }
  };
  return (
    <S.Overlay
      ref={dialogRef}
      aria-modal="true"
      aria-busy={busy}
      aria-labelledby={titleId}
      aria-describedby={hasDescription ? descriptionId : undefined}
      $showOverlay={showOverlay}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <S.Container $isClosing={isClosing} $variant={variant}>
        <S.Question id={titleId} $variant={variant}>
          {lines ? (
            lines.map((line) => <div key={line}>{line}</div>)
          ) : (
            <>
              {nickname && <strong>{nickname}</strong>}
              {question}
              {nickname2 && <> <strong>{nickname2}</strong></>}
              {question2}
            </>
          )}
        </S.Question>
        {hasDescription && (
          <S.Description id={descriptionId}>
            {descriptionLines
              ? descriptionLines.map((line) => <span key={line}>{line}</span>)
              : description}
          </S.Description>
        )}
        <S.BtnBox $variant={variant}>
          <S.Btn
            ref={cancelRef}
            type="button"
            $variant={variant}
            aria-disabled={isClosing || busy}
            onClick={handleClose}
          >
            {cancelText}
          </S.Btn>
          <S.Div $variant={variant}></S.Div>
          <S.Btn
            ref={confirmRef}
            type="button"
            aria-disabled={isClosing || confirmDisabled || busy}
            $variant={variant}
            $confirmColor={confirmColor}
            disabled={confirmDisabled}
            onClick={handleConfirm}
          >
            {confirmText}
          </S.Btn>
        </S.BtnBox>
      </S.Container>
    </S.Overlay>
  );
}
