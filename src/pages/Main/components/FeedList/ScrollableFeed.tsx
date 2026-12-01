import { useEffect, useRef } from "react";
import type { ReactNode, UIEvent } from "react";

import * as S from "./ScrollableFeed.styles";

// 네이티브 목록 스크롤 위에 움직일 때만 위치 표시를 띄운다.
export default function ScrollableFeed({ children }: { children: ReactNode }) {
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (hideTimer.current !== null) clearTimeout(hideTimer.current);
    },
    []
  );

  // 현재 스크롤 범위에 맞춰 표시 높이와 위치를 계산하고 마지막 이동 뒤 표시를 숨긴다.
  const showScrollIndicator = (event: UIEvent<HTMLDivElement>) => {
    const { clientHeight, scrollHeight, scrollTop } = event.currentTarget;
    const indicator = indicatorRef.current;
    const scrollRange = scrollHeight - clientHeight;
    if (!indicator || scrollRange <= 0) return;

    const trackHeight = Math.max(0, clientHeight - 8);
    const thumbHeight = Math.min(
      trackHeight,
      Math.max(24, (trackHeight * clientHeight) / scrollHeight)
    );
    const progress = Math.max(0, Math.min(1, scrollTop / scrollRange));
    indicator.style.height = `${thumbHeight}px`;
    indicator.style.transform = `translateY(${progress * (trackHeight - thumbHeight)}px)`;
    indicator.dataset.visible = "";

    if (hideTimer.current !== null) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      delete indicator.dataset.visible;
      hideTimer.current = null;
    }, 500);
  };

  return (
    <S.FeedViewport>
      <S.FeedList onScroll={showScrollIndicator}>{children}</S.FeedList>
      <S.ScrollIndicator ref={indicatorRef} aria-hidden="true" />
    </S.FeedViewport>
  );
}
