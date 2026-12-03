import styled from "@emotion/styled";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import Button from "@/components/Button/Button";
import PageTitle from "@/components/PageTitle/PageTitle";
import { profileQueryKeys } from "@/hooks/queries/useProfileQueries";
import Profile from "@/pages/SignUp/Profile/Profile";
import * as S from "@/pages/Start/Start.styles";
import theme from "@/styles/theme";

import { sampleProfiles } from "./sampleProfiles";
import {
  getDemoProfile,
  hasDemoSession,
  saveDemoProfile,
  type DemoProfile,
} from "./storage";

const DemoDescription = styled.p`
  margin: 0.625rem 0 0;
  color: ${theme.colors["indigo-200"]};
  ${theme.fonts.pretendard};
  font-size: 0.75rem;
  line-height: 1.4;
  text-align: center;
`;

export default function DemoOnboarding() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = getDemoProfile();
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  if (hasDemoSession()) return <Navigate to="/home" replace />;

  function finish(next: DemoProfile) {
    saveDemoProfile(next);
    void queryClient.invalidateQueries({ queryKey: profileQueryKeys.all });
    navigate("/home", { replace: true });
  }

  function startQuickly() {
    try {
      finish(
        profile ??
          sampleProfiles[Math.floor(Math.random() * sampleProfiles.length)]
      );
    } catch {
      setError("프로필을 이 브라우저에 저장하지 못했어요.");
    }
  }

  if (!showForm) {
    return (
      <S.Container>
        <PageTitle title="시작" heading />
        <S.TextBox>
          <S.TitleText>QuoteMe</S.TitleText>
          <S.Text>소소한 생각도 쿼트미로 소중하게 모아보세요.</S.Text>
          <DemoDescription>
            로그인 없이 둘러볼 수 있는 데모 버전이에요.
          </DemoDescription>
        </S.TextBox>
        <S.BtnBox>
          <Button
            title="바로 시작하기"
            font="pretendard"
            bgColor={theme.colors.white}
            fontcolor={theme.colors.primary}
            border="none"
            onClick={startQuickly}
          />
          <Button
            title="프로필 만들고 시작하기"
            font="pretendard"
            bgColor={theme.colors.primary}
            fontcolor={theme.colors.white}
            border={`1px solid ${theme.colors.white}`}
            disableActive
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
          />
          <S.LogButton aria-hidden="true" />
          {error && <S.Text role="alert">{error}</S.Text>}
        </S.BtnBox>
      </S.Container>
    );
  }

  return (
    <Profile portfolio={{ onBack: () => setShowForm(false), onSave: finish }} />
  );
}
