import { getResponse } from "msw";

import { handlers } from "@/mocks/handlers";

// 추천만 서버로 보내고 나머지 체험 요청은 브라우저에서 처리한다.
export async function portfolioFetch(input: RequestInfo | URL, init?: RequestInit) {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.origin !== window.location.origin) {
    throw new Error("체험 요청 주소가 올바르지 않아요.");
  }
  if (url.pathname === "/api/recommend") return fetch(request);

  const response = await getResponse(handlers, request);
  if (!response) throw new Error("등록되지 않은 체험 요청이에요.");
  return response;
}
