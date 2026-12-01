import styled from "@emotion/styled";
import { Link } from "react-router-dom";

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

export const FilterBox = styled.div`
  position: relative;
  width: 100%;
  z-index: 2;
`;

export const FilterButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  ${theme.fonts.pretendard}
  color: ${theme.colors.black};
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 140%;
  cursor: pointer;

  img {
    width: 1rem;
    height: 1rem;
  }
`;

export const FilterMenu = styled.div`
  position: absolute;
  top: 1.75rem;
  left: 0;
  width: 8.25rem;
  max-height: 16.5rem;
  border-radius: 4px;
  background-color: ${theme.colors.white};
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const FilterOption = styled.button<{ $active: boolean }>`
  width: 100%;
  min-height: 2.75rem;
  padding: 0 0.5rem;
  border-bottom: 1px solid ${theme.colors["grey-100"]};
  ${theme.fonts.pretendard}
  color: ${({ $active }) =>
    $active ? theme.colors.black : theme.colors.territory};
  font-size: 0.875rem;
  font-weight: 500;
  text-align: center;
  cursor: pointer;

  &:last-child {
    border-bottom: 0;
  }
`;

export const NoFeedText = styled.div`
  width: 100%;
  padding: 0 0 0.75rem;
  text-align: center;
  font-size: 1.125rem;
  line-height: 1.375rem;
  ${theme.fonts.batang}
  color: ${theme.colors["grey-400"]};
  font-weight: 700;
  letter-spacing: -0.36px;
`;

export const NoFeedbox = styled.div`
  margin-top: 11rem;
`;

export const NoFeedSubText = styled.div`
  width: 100%;
  color: var(--fg-subtle, ${theme.colors["grey-400"]});
  text-align: center;

  /* caption/description/md */
  ${theme.fonts.pretendard}
  font-size: var(--font-size-t2, 14px);
  font-style: normal;
  font-weight: var(--font-weight-regular, 400);
  line-height: var(--line-height-t2, 21px); /* 150% */
  letter-spacing: -0.28px;
`;

export const FilterCreateLink = styled(Link)`
  width: 100%;
  min-height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  ${theme.fonts.pretendard}
  color: ${theme.colors.black};
  font-size: 0.875rem;
  font-weight: 500;
`;

export const EmptyActionLink = styled(Link)`
  width: fit-content;
  min-height: 2.75rem;
  margin: 0 auto;
  padding: 0 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  ${theme.fonts.pretendard}
  color: ${theme.colors.primary};
  font-size: 0.875rem;
  font-weight: 600;
`;
