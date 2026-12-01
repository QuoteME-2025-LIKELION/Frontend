import styled from "@emotion/styled";

import { shortViewport } from "@/styles/responsive";
import theme from "@/styles/theme";

export const Container = styled.div`
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 393px;
  background-color: ${theme.colors.secondary};
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem 1.5rem 2.4375rem;
  overflow: hidden;

  ${shortViewport} {
    [data-page-scroll] & {
      flex: 0 0 auto;
      overflow: visible;
    }
  }
`;

export const TagBox = styled.div`
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;

  ${shortViewport} {
    [data-page-scroll] & {
      flex: 0 0 auto;
    }
  }
`;

export const TagScrollArea = styled.div`
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  ${shortViewport} {
    [data-page-scroll] & {
      flex: 0 0 auto;
      overflow: visible;
    }
  }
`;

export const Title = styled.div`
  ${theme.fonts.batang}
  color: ${theme.colors.black};
  font-size: 20px;
  font-weight: 700;
  line-height: 120%;
  letter-spacing: 0;
  text-align: center;
`;

export const Description = styled.p`
  ${theme.fonts.pretendard}
  color: ${theme.colors.territory};
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 135%;
  letter-spacing: 0;
  text-align: center;
`;

export const EmptyBox = styled.div`
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 6.5rem;
`;

export const EmptyTitle = styled.div`
  ${theme.fonts.batang}
  color: ${theme.colors.territory};
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 120%;
  letter-spacing: -0.36px;
  text-align: center;
`;

export const EmptyDescription = styled.div`
  ${theme.fonts.pretendard}
  margin-top: 0.875rem;
  color: ${theme.colors.territory};
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 135%;
  letter-spacing: 0;
  text-align: center;
`;


export const SelectedList = styled.div<{ $isEmpty: boolean }>`
  width: calc(100% + 3rem);
  min-height: 4.375rem;
  margin: 0.125rem -1.5rem 0;
  padding: 0.25rem 1.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  overflow-x: auto;
  overflow-y: hidden;
  opacity: ${({ $isEmpty }) => ($isEmpty ? 0 : 1)};
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const SelectedUser = styled.div`
  position: relative;
  flex: 0 0 auto;
  min-width: 3.25rem;
  min-height: 3.875rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  ${theme.fonts.pretendard}
  color: ${theme.colors.black};
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 120%;
  letter-spacing: -0.28px;
`;

export const SelectedAvatar = styled.div`
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background-color: ${theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  span {
    ${theme.fonts.batang}
    color: ${theme.colors.white};
    font-size: 1rem;
    line-height: 100%;
  }
`;

export const RemoveSelectedButton = styled.button`
  position: absolute;
  top: 0.125rem;
  right: 0.3125rem;
  width: 0.875rem;
  height: 0.875rem;
  border-radius: 50%;
  background-color: ${theme.colors.territory};
  color: ${theme.colors.white};
  font-size: 0.625rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

export const TagRequestListTitle = styled.div`
  margin-top: 0.75rem;
  ${theme.fonts.batang}
  color: ${theme.colors.black};
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 120%;
  letter-spacing: -0.36px;
`;

export const TagTabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.875rem;
`;

export const TagTab = styled.button`
  min-height: 2.75rem;
  padding: 0;
  cursor: pointer;
  ${theme.fonts.batang}
  font-size: 1rem;
  font-weight: 700;
  color: ${theme.colors["grey-400"]};

  &[aria-pressed="true"] {
    color: ${theme.colors["grey-950"]};
  }
`;

export const TagList = styled.div`
  width: 100%;
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
`;

export const TagItem = styled.button<{
  $showBorder: boolean;
  $separateAfter?: boolean;
}>`
  width: 100%;
  min-height: 3.625rem;
  display: grid;
  grid-template-columns: 2.8125rem minmax(0, 1fr) 1.5rem;
  gap: 0.6875rem;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: ${({ $showBorder }) =>
    $showBorder ? `1px solid ${theme.colors["grey-100"]}` : "0"};
  margin-bottom: ${({ $separateAfter }) => ($separateAfter ? "1.375rem" : "0")};
  background-color: transparent;
  cursor: pointer;
`;

export const ProfileImg = styled.img`
  width: 2.8125rem;
  height: 2.8125rem;
  border-radius: 50%;
  object-fit: cover;
`;

export const DefaultProfileImg = styled.div`
  width: 2.8125rem;
  height: 2.8125rem;
  border-radius: 50%;
  background-color: ${theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  ${theme.fonts.batang}
  color: ${theme.colors.white};
  font-size: 1.75rem;
  line-height: 100%;
`;

export const UserBox = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  text-align: left;
`;

export const Username = styled.div`
  ${theme.fonts.pretendard}
  color: ${theme.colors.black};
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 120%;
  letter-spacing: -0.28px;
`;

export const Intro = styled.div`
  ${theme.fonts.pretendard}
  color: ${theme.colors.territory};
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 120%;
  letter-spacing: -0.28px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Checkbox = styled.span`
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 1.5rem;
    height: 1.5rem;
    display: block;
  }
`;

export const ActionBar = styled.div<{ $single: boolean }>`
  width: 100%;
  margin-top: auto;
  padding-top: 1.5rem;
  display: grid;
  grid-template-columns: ${({ $single }) =>
    $single ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))"};
  gap: 0.75rem;
`;

export const ActionButton = styled.button`
  min-height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 0.5px solid ${theme.colors.primary};
  border-bottom: 0.5px solid ${theme.colors.primary};
  background-color: transparent;
  ${theme.fonts.pretendard}
  color: ${theme.colors.black};
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 120%;
  cursor: pointer;

  &:disabled {
    border-color: ${theme.colors["grey-100"]};
    color: ${theme.colors["grey-200"]};
    cursor: default;
  }

  &:active:not(:disabled) {
    background-color: rgba(20, 56, 88, 0.08);
  }
`;
