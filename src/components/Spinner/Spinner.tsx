import VisuallyHidden from "@/components/VisuallyHidden/VisuallyHidden";

import * as S from "./Spinner.styles";

/**
 * 로딩 스피너 컴포넌트
 */
export default function Spinner({ inline = false }: { inline?: boolean }) {
  return (
    <S.SpinnerContainer $inline={inline} role="status" aria-atomic="true">
      <VisuallyHidden>불러오는 중입니다.</VisuallyHidden>
      <S.Spinner $inline={inline} aria-hidden="true" />
    </S.SpinnerContainer>
  );
}
