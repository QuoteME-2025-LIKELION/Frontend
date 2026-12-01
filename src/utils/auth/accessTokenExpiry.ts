// 서버 재확인 시점을 계산하기 위해 서명을 검증하지 않고 JWT 만료 시각만 읽는다.
export function getAccessTokenExpiry(token: string | null): number | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(normalized)) as { exp?: unknown };
    return typeof exp === "number" && Number.isFinite(exp) && exp > 0
      ? exp * 1000 : null;
  } catch {
    return null;
  }
}

// 만료 정보가 없으면 주기적으로 확인하고 만료 시각이 가까우면 더 빨리 확인한다.
export function getSessionCheckDelay(expiresAt: number | null, now = Date.now()) {
  return expiresAt === null ? 60_000 : Math.max(1_000, Math.min(expiresAt - now + 1_000, 60_000));
}
