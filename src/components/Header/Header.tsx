import type { ReactNode } from "react";

import theme from "@/styles/theme";

import * as S from "./Header.styles";

interface HeaderProps {
  showBackBtn: boolean;
  showXBtn: boolean;
  title: string;
  backgroundColor: "primary" | "secondary" | "white";
  onClickBackBtn?: () => void;
  onClickXBtn?: () => void;
  rightElement?: ReactNode;
}

// 화면 제목과 뒤로가기·닫기 버튼을 공통 헤더 배치로 표시한다.
export default function Header({
  showBackBtn,
  showXBtn,
  title,
  backgroundColor = "white",
  onClickBackBtn,
  onClickXBtn,
  rightElement,
}: HeaderProps) {
  return (
    <S.Wrapper $backgroundColor={backgroundColor}>
      <S.Container>
        {showBackBtn ? (
          <button type="button" aria-label="뒤로가기" onClick={onClickBackBtn}>
            <svg
              aria-hidden="true"
              focusable="false"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15 18L9 12L15 6"
                stroke={backgroundColor === "primary" ? theme.colors.white : theme.colors.black}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : showXBtn ? (
          <button type="button" aria-label="닫기" onClick={onClickXBtn}>
            <svg
              aria-hidden="true"
              focusable="false"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M18 6L6 18M6 6L18 18"
                stroke={backgroundColor === "primary" ? theme.colors.white : theme.colors.black}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : null}
        <div role="heading" aria-level={1}>
          {title}
        </div>
        {rightElement ?? <S.Div></S.Div>}
      </S.Container>
    </S.Wrapper>
  );
}
