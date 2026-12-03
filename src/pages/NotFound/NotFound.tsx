import PageTitle from "@/components/PageTitle/PageTitle";

import * as S from "./NotFound.styles";

export default function NotFound({ loadError = false }: { loadError?: boolean }) {
  return (
    <>
      <PageTitle title={loadError ? "화면을 불러오지 못했어요" : "Not Found"} heading />
      <S.Container>
        <S.Content>
          <S.SorryBox>
            <S.SorryText>Sorry</S.SorryText>
            <S.Sorry503>503</S.Sorry503>
          </S.SorryBox>
          <S.Main>
            <S.TextBox>급할수록 돌아가라.</S.TextBox>
            <S.Div />
            <S.Footer>
              <div>{loadError ? "화면을 불러오지 못했어요." : "아직 준비 중인 페이지입니다."}</div>
              <div>
                <div>―</div>
                <div>QuoteMe</div>
              </div>
            </S.Footer>
            {loadError && <S.RecoveryLink href="/home">홈 화면으로 돌아가기</S.RecoveryLink>}
          </S.Main>
        </S.Content>
      </S.Container>
    </>
  );
}
