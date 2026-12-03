import { useEffect, useRef, useState } from "react";

import * as S from "./ToastModal.styles";

interface ToastModalProps {
  isVisible?: boolean;
  onClose?: () => void;
  errorMessage?: string;
  showOverlay?: boolean;
  text?: string;
  redText?: string;
  isOnShare?: boolean;
  variant?: "default" | "snackbar";
}

// 동작 결과나 조회 오류를 잠시 알리고 이미지 저장 중에는 진행 안내를 유지한다.
export default function ToastModal({
  isVisible,
  onClose,
  showOverlay = false,
  text,
  errorMessage = "",
  redText,
  isOnShare = false,
  variant = "snackbar",
}: ToastModalProps) {
  const [dismissedError, setDismissedError] = useState(false);
  if (!errorMessage && dismissedError) setDismissedError(false);
  const visible = isVisible || Boolean(errorMessage && !dismissedError);
  const message = isVisible ? text : errorMessage;
  const closeRef = useRef<() => void>(() => {});
  useEffect(() => {
    closeRef.current = () => {
      if (errorMessage) setDismissedError(true);
      onClose?.();
    };
  }, [errorMessage, onClose]);
  useEffect(() => {
    if (!visible || isOnShare) return;
    const timer = setTimeout(() => closeRef.current(), 1500);
    return () => clearTimeout(timer);
  }, [visible, message, isOnShare]);

  if (!visible) return null;
  return (
    <S.Overlay $showOverlay={showOverlay} data-toast-overlay="">
      <S.Container
        role="status"
        aria-atomic="true"
        $isOnShare={isOnShare}
        $variant={variant}
      >
        <div>
          {message}{redText && <S.RedText>{redText}</S.RedText>}
        </div>
      </S.Container>
    </S.Overlay>
  );
}
