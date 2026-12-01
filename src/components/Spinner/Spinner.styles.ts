import { keyframes } from "@emotion/react";
import styled from "@emotion/styled";

import theme from "@/styles/theme";

export const SpinnerContainer = styled.div<{ $inline: boolean }>`
  position: ${({ $inline }) => ($inline ? "static" : "fixed")};
  inset: 0;
  z-index: ${({ $inline }) => ($inline ? "auto" : 9998)};
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${({ $inline }) =>
    $inline ? "transparent" : "rgba(0, 0, 0, 0.1)"};
`;

const spin = keyframes`
  100%
  {
    transform: rotate(360deg);
  }
`;

export const Spinner = styled.div<{ $inline: boolean; $tone: "light" | "primary" }>`
  display: flex;
  justify-content: center;
  align-items: center;
  width: ${({ $inline }) => ($inline ? "1.25rem" : "50px")};
  aspect-ratio: 1;
  border: 3px solid
    ${({ $tone }) => ($tone === "primary" ? theme.colors["grey-200"] : "rgba(255, 255, 255, 0.3)")};
  box-sizing: border-box;
  border-top-color: ${({ $tone }) =>
    $tone === "primary" ? theme.colors.primary : theme.colors.white};
  border-radius: 100%;

  animation: ${spin} 1s ease-in-out infinite;
`;
