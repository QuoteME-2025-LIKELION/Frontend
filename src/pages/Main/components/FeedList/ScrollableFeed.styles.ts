import styled from "@emotion/styled";

import { shortViewport } from "@/styles/responsive";
import theme from "@/styles/theme";

export const FeedViewport = styled.div`
  position: relative;
  width: 100%;
  max-width: 393px;
  height: 100%;
  min-height: 0;

  ${shortViewport} {
    height: auto;
    flex: 0 0 auto;
  }
`;

export const ScrollIndicator = styled.span`
  position: absolute;
  inset-block-start: 4px;
  inset-inline-end: 4px;
  width: 3px;
  border-radius: 999px;
  background: ${theme.colors["grey-400"]};
  opacity: 0;
  pointer-events: none;
  transition: opacity 160ms ease-out;

  &[data-visible] {
    opacity: 1;
  }

  ${shortViewport} {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const FeedList = styled.div`
  width: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1.5rem 2.5rem;
  max-width: 393px;
  background-color: ${theme.colors.secondary};
  height: 100%;
  overflow-y: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  gap: 1.25rem;

  /* 명언 이미지 저장을 감안해 각 Feed에 padding 추가 */
  & > div:not([data-toast-overlay]) {
    width: 100%;
    padding: 0;
  }

  ${shortViewport} {
    [data-page-scroll] & {
      height: auto;
      flex: 0 0 auto;
      overflow: visible;
    }
  }
`;
