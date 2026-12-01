import VisuallyHidden from "@/components/VisuallyHidden/VisuallyHidden";

import * as S from "./Spinner.styles";

// 로딩 표시를 영역 안이나 화면 위에 배치하고 보조기기에 상태를 알린다.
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
