import styled from "@emotion/styled";

import theme from "@/styles/theme";

export const Container = styled.button`
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr);
  align-items: start;
  width: 100%;
  background-color: transparent;
  gap: 0.75rem;
  padding: 0.875rem 0;
  border-bottom: 1px solid ${theme.colors["grey-100"]};
  text-align: left;
`;

export const Wrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  min-height: 2.75rem;
  gap: 0.75rem; /* 12px */
  overflow: hidden;
`;

export const TextBox = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  justify-self: flex-start;
  flex-grow: 1;
  flex-shrink: 1;
  min-width: 0;
  padding-inline: 0.125rem;

  ${theme.fonts.pretendard}
  color: ${theme.colors.black};
  font-size: 0.875rem; /* 14px */
  font-weight: 600;
  letter-spacing: -0.28px;
  overflow: hidden;
`;

export const Photo = styled.img`
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  object-fit: cover;
`;

export const Icon = styled.span<{ $isRead: boolean }>`
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $isRead }) =>
    $isRead ? theme.colors.white : theme.colors.primary};
  border: 1px solid
    ${({ $isRead }) =>
      $isRead ? theme.colors["grey-100"] : theme.colors.primary};
  color: ${({ $isRead }) =>
    $isRead ? theme.colors["grey-400"] : theme.colors.white};
  ${theme.fonts.batang};
  font-size: 1.5rem;
  font-weight: 700;
  flex-shrink: 0;
`;

export const Category = styled.span`
  margin-bottom: 0.25rem;
  ${theme.fonts.pretendard};
  color: ${theme.colors["indigo-500"]};
  font-size: 0.75rem;
  font-weight: 500;
`;

export const Message = styled.div<{ $isRead: boolean }>`
  color: ${({ $isRead }) =>
    $isRead ? theme.colors["grey-400"] : theme.colors.black};
  overflow-wrap: anywhere;
  white-space: pre-line;
  max-width: 100%;
  line-height: 1.35;
`;

export const Timestamp = styled.div`
  flex-shrink: 0;
  white-space: nowrap;
  ${theme.fonts.pretendard}
  color: ${theme.colors.territory};
  font-size: 0.8125rem; /* 13px */
  font-weight: 500;
  letter-spacing: -0.28px;
`;
