import VisuallyHidden from "@/components/VisuallyHidden/VisuallyHidden";

import * as S from "./Spinner.styles";

/**
 * 로딩 스피너 컴포넌트
 */
export default function Spinner({
  inline = false,
  tone = "light",
  label = "불러오는 중입니다.",
}: {
  inline?: boolean;
  tone?: "light" | "primary";
  label?: string;
}) {
  return (
    <S.SpinnerContainer $inline={inline} role="status" aria-atomic="true">
      <VisuallyHidden>{label}</VisuallyHidden>
      <S.Spinner $inline={inline} $tone={tone} aria-hidden="true" />
    </S.SpinnerContainer>
  );
}
