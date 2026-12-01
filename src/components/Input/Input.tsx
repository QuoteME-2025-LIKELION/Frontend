import type { ComponentPropsWithRef } from "react";

import * as S from "./Input.styles";

interface InputProps extends ComponentPropsWithRef<"input"> {
  hideSpin?: boolean;
}

// 입력 속성과 접근성 이름, ref를 실제 입력 요소에 전달한다.
export default function Input({ hideSpin, ...props }: InputProps) {
  return <S.Input {...props} $hideSpin={hideSpin} />;
}
