import { http, HttpResponse } from "msw";

import type { UpdateAccountRequest } from "@/api/profileApi";
import { isPortfolio } from "@/demo/mode";
import { getDemoProfile, hasDemoSession, saveDemoProfile } from "@/demo/storage";

import { getMockMember, MOCK_PROFILE_IMAGE, mockGroups, mockState } from "../state";

export const profileHandlers = [
  // ==========================================
  // 2. 프로필 (Profile)
  // ==========================================
  http.get("/api/profile", () => {
    return HttpResponse.json({
      id: 1,
      profileCompleted: true,
      nickname: "해원",
      email: "guest@quoteme.com",
      introduction: "평범한 날의 한 줄을 남겨요.",
      profileImageUrl: MOCK_PROFILE_IMAGE,
      profileImage: MOCK_PROFILE_IMAGE,
      ...(isPortfolio ? getDemoProfile() : null),
    });
  }),
  // 현재 목 세션은 게스트이며 setup은 서버 계약상 허용되지 않는다.
  http.put("/api/profile/setup", () =>
    HttpResponse.json({ message: "게스트는 프로필을 설정할 수 없습니다." }, { status: 403 })
  ),
  http.put("/api/profile", async ({ request }) => {
    if (isPortfolio) {
      if (!hasDemoSession()) return new HttpResponse(null, { status: 401 });

      let data: { nickname?: unknown; introduction?: unknown } | null;
      try {
        const input = (await request.formData()).get("data");
        data = input ? JSON.parse(typeof input === "string" ? input : await input.text()) : null;
      } catch {
        return HttpResponse.json({ message: "프로필 정보를 확인해 주세요." }, { status: 400 });
      }

      if (typeof data?.nickname !== "string" || !data.nickname.trim() ||
          typeof data.introduction !== "string") {
        return HttpResponse.json({ message: "프로필 정보를 확인해 주세요." }, { status: 400 });
      }

      const profile = {
        ...getDemoProfile(),
        nickname: data.nickname.trim(),
        introduction: data.introduction,
      };
      saveDemoProfile(profile);
      return HttpResponse.json({
        id: 1,
        profileCompleted: true,
        ...profile,
        profileImageUrl: MOCK_PROFILE_IMAGE,
        profileImage: MOCK_PROFILE_IMAGE,
      });
    }

    // 목 개발용 응답
    return HttpResponse.json({
      id: 1,
      profileCompleted: true,
      nickname: "수정된닉네임",
      email: "guest@quoteme.com",
      introduction: "프로필이 수정되었습니다.",
      profileImageUrl: MOCK_PROFILE_IMAGE,
      profileImage: MOCK_PROFILE_IMAGE,
    });
  }),
  http.get("/api/profile/account", () => {
    if (!isPortfolio) return HttpResponse.json(mockState.mockAccountInfo);

    const profile = getDemoProfile();
    if (!hasDemoSession() || !profile) return new HttpResponse(null, { status: 401 });
    return HttpResponse.json({
      email: mockState.mockAccountInfo.email,
      gender: profile.gender ?? "ETC",
      birthYear: profile.birthYear ?? null,
    });
  }),
  http.put("/api/profile/account", async ({ request }) => {
    const body = (await request.json()) as Partial<UpdateAccountRequest>;
    const { gender } = body;
    const validGender = gender === "MALE" || gender === "FEMALE" || gender === "ETC";
    const birthYear = Number(body.birthYear);
    const validBirthYear = /^\d{4}$/.test(body.birthYear ?? "") &&
      birthYear >= 1900 && birthYear <= new Date().getFullYear();
    const keepMissingYear = isPortfolio && body.birthYear === "";
    if (!body.email || !validGender || (!validBirthYear && !keepMissingYear)) {
      return HttpResponse.json(
        { message: "계정 정보를 확인해 주세요." },
        { status: 400 }
      );
    }
    if (isPortfolio) {
      const profile = getDemoProfile();
      if (!hasDemoSession() || !profile) return new HttpResponse(null, { status: 401 });
      saveDemoProfile({
        ...profile,
        gender,
        birthYear: validBirthYear ? birthYear : profile.birthYear,
      });
    } else {
      mockState.mockAccountInfo = { ...mockState.mockAccountInfo, ...body };
    }
    return HttpResponse.json("계정 정보가 수정되었습니다.");
  }),
  http.delete("/api/profile/account", () => {
    return new HttpResponse(null, { status: 200 });
  }),
  http.get("/api/profile/:id", ({ params }) => {
    const id = Number(params.id);
    const member = isPortfolio
      ? getMockMember(id) ?? mockGroups.flatMap((group) => group.members).find((item) => item.id === id)
      : undefined;
    return HttpResponse.json({
      id,
      nickname: member?.nickname ?? `타인_${params.id}`,
      introduction: member?.introduction ?? "타인 프로필 소개글입니다.",
      profileImageUrl: MOCK_PROFILE_IMAGE,
    });
  }),
];
