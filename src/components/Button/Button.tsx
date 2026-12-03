import type { ComponentPropsWithRef } from "react";

import * as S from "./Button.styles";

interface ButtonProps extends Omit<ComponentPropsWithRef<"button">, "title"> {
  title: string;
  font?: "batang" | "pretendard";
  bgColor?: string;
  fontcolor?: string;
  border?: string;
  disableActive?: boolean;
}

// 기본 동작 버튼은 폼을 제출하지 않으며 제출이 필요할 때만 type을 지정한다.
export default function Button({
  title,
  children,
  type = "button",
  font = "batang",
  bgColor,
  fontcolor,
  border,
  disableActive = false,
  ...props
}: ButtonProps) {
  return (
    <S.Button
      {...props}
      type={type}
      $font={font}
      $bgColor={bgColor}
      $fontColor={fontcolor}
      $border={border}
      $disableActive={disableActive}
    >
      <S.ButtonContent>
        {children}
        <span>{title}</span>
      </S.ButtonContent>
    </S.Button>
  );
}
