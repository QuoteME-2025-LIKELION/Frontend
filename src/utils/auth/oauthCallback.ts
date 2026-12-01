// 소셜 로그인이나 계정 연동 실패 사유를 화면 안내 문구로 변환한다.
export function getOAuthFailureMessage(reason: string | null) {
  switch (reason) {
    case "account_not_found": return "가입된 계정이 없어요.";
    case "email_not_verified": return "소셜 계정의 이메일 인증이 필요해요.";
    case "already_linked": return "이미 연동된 계정이에요.";
    case "provider_already_linked": return "이미 연동된 계정이에요.";
    default: return "소셜 로그인에 실패했어요.";
  }
}

// 콜백 파라미터에서 이동 경로와 로그인 또는 계정 연동 결과를 결정한다.
export function resolveOAuthCallback(params: URLSearchParams) {
  const linked = params.get("linked");
  if (linked === "google" || linked === "kakao") {
    return { path: "/account-setting", linked: true, message: "계정이 연동되었습니다." };
  }
  const reason = params.get("reason");
  if (reason) {
    return {
      path: reason === "already_linked" || reason === "provider_already_linked" ? "/account-setting" : "/",
      message: getOAuthFailureMessage(reason),
    };
  }
  const token = params.get("accessToken");
  if (!token?.trim()) return { path: "/", message: getOAuthFailureMessage(null) };
  // 완료 상태는 보호 라우트의 GET /api/profile로 확인한다.
  return { path: "/home", token };
}
