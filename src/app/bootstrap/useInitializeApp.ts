import { useEffect } from "react";

import { isPortfolio } from "@/demo/mode";
import useAuthStore from "@/stores/useAuthStore";

// 라우트가 인증 여부를 확인하기 전에 저장된 로그인 상태를 복원한다.
export function useInitializeApp() {
  const { isLoading, initializeAuth } = useAuthStore();

  useEffect(() => {
    // 새로고침 후 localStorage의 토큰을 기준으로 인증 상태 복원
    if (!isPortfolio) initializeAuth();
  }, [initializeAuth]);

  return { isLoading: !isPortfolio && isLoading };
}
