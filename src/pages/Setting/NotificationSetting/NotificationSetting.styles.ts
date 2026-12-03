import styled from "@emotion/styled";

import theme from "@/styles/theme";

export const Container = styled.div`
  width: 100%;
  max-width: 393px;
  height: 100vh;
  background: ${theme.colors.secondary};
`;

export const List = styled.div`
  width: 100%;
  padding: 3rem 1.5rem 0;
`;

export const Row = styled.button<{ $disabled?: boolean }>`
  width: 100%;
  min-height: 4.625rem;
  padding: 0.875rem 0.75rem 0.875rem 2.25rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 1rem;
  border-bottom: 1px solid ${theme.colors["grey-100"]};
  text-align: left;
  color: ${({ $disabled }) =>
    $disabled ? theme.colors["grey-200"] : theme.colors["grey-950"]};
`;

export const MasterRow = styled(Row)`
  min-height: 2.875rem;
  padding: 0 0.75rem;
`;

export const TextBox = styled.span`
  min-width: 0;
`;

export const Title = styled.span`
  display: block;
  ${theme.fonts.pretendard};
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.015rem;
`;

export const Description = styled.span`
  display: block;
  margin-top: 0.5rem;
  ${theme.fonts.pretendard};
  color: inherit;
  opacity: 0.72;
  font-size: 0.8125rem;
  font-weight: 400;
  line-height: 1.45;
  letter-spacing: -0.0125rem;
  word-break: keep-all;
`;

export const Value = styled.span<{ $active?: boolean; $disabled?: boolean }>`
  ${theme.fonts.pretendard};
  color: ${({ $active, $disabled }) => {
    if ($disabled) return theme.colors["grey-200"];
    return $active ? theme.colors.primary : theme.colors["grey-400"];
  }};
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: -0.0125rem;
  white-space: nowrap;
`;

export const PickerOverlay = styled.dialog`
  position: fixed;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  color: inherit;
  inset: 0;
  z-index: 9997;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(0, 0, 0, 0.36);
  &:not([open]) {
    display: none;
  }
  &::backdrop {
    background: transparent;
  }
`;

export const PickerSheet = styled.div`
  max-height: 100%;
  overflow-y: auto;
  width: 100%;
  max-width: 393px;
  padding: 2.125rem 1.5rem 2.75rem;
  border-radius: 0.75rem 0.75rem 0 0;
  background: ${theme.colors.secondary};
`;

export const PickerGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 0.75rem;
`;

export const PickerColumn = styled.div`
  --picker-column-height: 7.875rem;
  --picker-option-height: 1.75rem;
  height: var(--picker-column-height);
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.875rem;
  padding: calc((var(--picker-column-height) - var(--picker-option-height)) / 2) 0;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const PickerOption = styled.button<{ $selected?: boolean }>`
  width: 100%;
  min-height: var(--picker-option-height);
  scroll-snap-align: center;
  ${theme.fonts.batang};
  color: ${({ $selected }) =>
    $selected ? theme.colors["grey-950"] : theme.colors["grey-300"]};
  font-size: 1.25rem;
  font-weight: ${({ $selected }) => ($selected ? 700 : 500)};
  letter-spacing: -0.025rem;
`;

export const PickerDoneButton = styled.button`
  width: 100%;
  margin-top: 2rem;
  padding: 0.875rem 0;
  border-top: 1px solid #8392a0;
  border-bottom: 1px solid #8392a0;
  ${theme.fonts.pretendard};
  color: ${theme.colors["grey-950"]};
  font-size: 0.9375rem;
  font-weight: 500;
  letter-spacing: -0.28px;
`;
