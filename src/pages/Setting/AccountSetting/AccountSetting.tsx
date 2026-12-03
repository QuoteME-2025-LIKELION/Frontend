import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { profileApi, type LinkedProvider } from "@/api/profileApi";
import googleIcon from "@/assets/icons/account/google.png";
import kakaoIcon from "@/assets/icons/account/kakao.png";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { isPortfolio } from "@/demo/mode";
import { useLogoutMutation } from "@/hooks/queries/useAuthQueries";
import {
  useAccountProfileQuery,
  useUpdateAccountMutation,
} from "@/hooks/queries/useProfileQueries";
import useModalDialog from "@/hooks/ui/useModalDialog";
import useAuthStore from "@/stores/useAuthStore";
import { EMPTY_BLOCKED_MEMBERS, isModerationPreview, useModerationPreviewStore } from "@/stores/useModerationPreviewStore";
import { getPreferredScrollBehavior } from "@/utils/getPreferredScrollBehavior";

import * as S from "./AccountSetting.styles";

type SheetType = "gender" | "birth" | null;
type GenderValue = "FEMALE" | "MALE" | "ETC";

const GENDER_OPTIONS: Array<{ value: GenderValue; label: string }> = [
  { value: "FEMALE", label: "여성" },
  { value: "MALE", label: "남성" },
  { value: "ETC", label: "선택 안 함" },
];
const DEFAULT_GENDER: GenderValue = "ETC";

const CURRENT_YEAR = new Date().getFullYear();
const MIN_BIRTH_YEAR = 1900;
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - MIN_BIRTH_YEAR + 1 },
  (_, index) => CURRENT_YEAR - index
);

function normalizeGender(gender: string | null | undefined): GenderValue {
  return gender === "FEMALE" || gender === "MALE" || gender === "ETC"
    ? gender
    : DEFAULT_GENDER;
}

function parseBirthYear(year: string | number | null | undefined) {
  const parsed = typeof year === "number" ? year : Number(year);

  return /^\d{4}$/.test(String(year)) &&
    Number.isInteger(parsed) && parsed >= MIN_BIRTH_YEAR && parsed <= CURRENT_YEAR
    ? parsed : null;
}

function formatGender(gender: GenderValue) {
  return GENDER_OPTIONS.find((option) => option.value === gender)?.label ?? "";
}

function formatBirthYear(year: number | null) {
  return year ? `${year}년` : "";
}

// 계정 정보 조회와 성별·출생연도 편집 및 소셜 연동을 관리한다.
export default function AccountSetting() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useAuthStore((state) => state.sessionVersion);
  const blockedMembers = useModerationPreviewStore((state) => state.blockedBySession[session] ?? EMPTY_BLOCKED_MEMBERS);
  const { mutateAsync: logout, isPending: isLoggingOut } = useLogoutMutation();
  const {
    data: accountProfile,
    isError: isAccountProfileError,
    isPending: isAccountProfilePending,
  } = useAccountProfileQuery();
  const updateAccountMutation = useUpdateAccountMutation();
  const [genderDraft, setGenderDraft] = useState<GenderValue | null>(null);
  const [birthYearDraft, setBirthYearDraft] = useState<number | null>(null);
  const [sheetType, setSheetType] = useState<SheetType>(null);
  const [toastMessage, setToastMessage] = useState(
    typeof location.state?.oauthMessage === "string" ? location.state.oauthMessage : ""
  );
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const sheetRef = useModalDialog(sheetType !== null, { dialogKey: sheetType });
  const selectedYearRef = useRef<HTMLButtonElement | null>(null);
  const saving = useRef(false);
  const isSaving = updateAccountMutation.isPending;
  const savedGender = normalizeGender(accountProfile?.gender);
  const savedBirthYear = parseBirthYear(accountProfile?.birthYear);
  const currentGender = genderDraft ?? savedGender;
  const currentBirthYear = birthYearDraft ?? savedBirthYear;
  const canEdit = Boolean(accountProfile) && !isSaving;

  const openSheet = (type: Exclude<SheetType, null>) => {
    if (!canEdit || saving.current) return;
    setToastMessage("");
    setGenderDraft(savedGender);
    setBirthYearDraft(savedBirthYear);
    setSheetType(type);
  };
  const closeSheet = () => {
    if (saving.current) return;
    setToastMessage("");
    setSheetType(null);
  };

  const getProviderStatus = (provider: LinkedProvider) => {
    if (isPortfolio) return "준비 중";
    if (isAccountProfilePending) return "확인 중";
    if (isAccountProfileError || !accountProfile) return "확인 불가";
    if (Array.isArray(accountProfile.linkedAccounts)) {
      return accountProfile.linkedAccounts.some((account) => account.provider === provider)
        ? "연동됨" : "미연동";
    }
    // 이전 응답에서는 확인 가능한 단일 provider만 연동으로 표시한다.
    return accountProfile.provider === provider ? "연동됨" : "확인 불가";
  };

  useEffect(() => {
    if (sheetType !== "birth") return;
    const frame = window.requestAnimationFrame(() => {
      selectedYearRef.current?.scrollIntoView({
        block: "center",
        behavior: "auto",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [sheetType]);

  // 계정 저장에 필요한 값이 비어 있으면 요청 전에 해당 선택 시트를 연다.
  const saveAccount = async () => {
    if (!accountProfile || saving.current) return;
    if (!accountProfile.email) {
      setToastMessage("계정 이메일을 불러오지 못했어요.");
      return;
    }
    if (currentBirthYear === null && !isPortfolio) {
      setSheetType("birth");
      setToastMessage("출생연도를 선택해 주세요.");
      return;
    }
    if (currentGender === savedGender && currentBirthYear === savedBirthYear) {
      closeSheet();
      return;
    }

    saving.current = true;
    setToastMessage("");
    try {
      await updateAccountMutation.mutateAsync({
        email: accountProfile.email,
        gender: currentGender,
        birthYear: currentBirthYear?.toString() ?? "",
      });
      setSheetType(null);
      setToastMessage("계정 정보가 저장되었습니다.");
    } catch (error) {
      console.error("계정 정보 저장 실패", error);
      setToastMessage("계정 정보를 저장하지 못했어요.");
    } finally {
      saving.current = false;
    }
  };

  const centerSelectedOption = (element: HTMLButtonElement) => {
    element.scrollIntoView({
      block: "center",
      behavior: getPreferredScrollBehavior(),
    });
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    try {
      await logout();
      navigate("/", { replace: true });
    } catch {
      setShowLogoutConfirm(false);
      setToastMessage("로그아웃에 실패했습니다.");
    }
  };

  return (
    <>
      <PageTitle title="계정 관리" />
      <S.Container>
        {!sheetType && (toastMessage || isAccountProfileError) && (
          <ToastModal
            isVisible={Boolean(toastMessage)}
            onClose={() => setToastMessage("")}
            text={toastMessage}
            errorMessage={isAccountProfileError ? "계정 정보를 불러오지 못했어요." : ""}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {showLogoutConfirm && (
          <ConfirmModal
            question="로그아웃하시겠어요?"
            variant="card"
            onClose={() => setShowLogoutConfirm(false)}
            onConfirm={handleLogout}
            confirmDisabled={isLoggingOut}
          />
        )}
        <Header
          showBackBtn={true}
          showXBtn={false}
          title="계정 관리"
          backgroundColor="secondary"
          onClickBackBtn={() => {
            if (saving.current) return;
            if (location.state?.backToPrevious === true) navigate(-1);
            else navigate("/home", { replace: true });
          }}
        />
        <S.Content>
          <S.Section>
            <S.SectionTitle>계정 정보</S.SectionTitle>
            {isAccountProfilePending && (
              <Spinner inline tone="primary" label="계정 정보를 불러오는 중이에요" />
            )}
            <S.InfoList>
              <S.InfoRow
                type="button"
                aria-haspopup="dialog"
                aria-expanded={sheetType === "gender"}
                disabled={!canEdit}
                onClick={() => openSheet("gender")}
              >
                <S.RowLabel>성별</S.RowLabel>
                <S.RowValue>{formatGender(savedGender)}</S.RowValue>
              </S.InfoRow>
              <S.InfoRow
                type="button"
                aria-haspopup="dialog"
                aria-expanded={sheetType === "birth"}
                disabled={!canEdit}
                onClick={() => openSheet("birth")}
              >
                <S.RowLabel>출생연도</S.RowLabel>
                <S.RowValue>{formatBirthYear(savedBirthYear)}</S.RowValue>
              </S.InfoRow>
              <S.InfoRow
                type="button"
                disabled={isPortfolio}
                onClick={() => navigate("/blocked-members")}
              >
                <S.RowLabel>차단 목록</S.RowLabel>
                {isPortfolio ? (
                  <S.RowValue>준비 중</S.RowValue>
                ) : (
                  <S.BlockedValue>
                    {isModerationPreview && `${blockedMembers.length}명`}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                      <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </S.BlockedValue>
                )}
              </S.InfoRow>
            </S.InfoList>
          </S.Section>

          <S.Section>
            <S.SectionTitle>계정 연동</S.SectionTitle>
            <S.LinkedList>
              <S.LinkedRow>
                <S.ProviderIconFrame>
                  <S.ProviderIcon src={googleIcon} alt="" />
                </S.ProviderIconFrame>
                <S.ProviderName>구글</S.ProviderName>
                {getProviderStatus("GOOGLE") === "미연동" ? (
                  <S.ProviderLink
                    href={profileApi.getAccountLinkUrl("GOOGLE")}
                    aria-label="구글 계정 연동하기"
                  >
                    연동하기
                  </S.ProviderLink>
                ) : (
                  <S.ProviderStatus>{getProviderStatus("GOOGLE")}</S.ProviderStatus>
                )}
              </S.LinkedRow>
              <S.LinkedRow>
                <S.ProviderIconFrame>
                  <S.ProviderIcon src={kakaoIcon} alt="" />
                </S.ProviderIconFrame>
                <S.ProviderName>카카오</S.ProviderName>
                {getProviderStatus("KAKAO") === "미연동" ? (
                  <S.ProviderLink
                    href={profileApi.getAccountLinkUrl("KAKAO")}
                    aria-label="카카오 계정 연동하기"
                  >
                    연동하기
                  </S.ProviderLink>
                ) : (
                  <S.ProviderStatus>{getProviderStatus("KAKAO")}</S.ProviderStatus>
                )}
              </S.LinkedRow>
            </S.LinkedList>
          </S.Section>
        </S.Content>

        <S.BottomActions>
          <S.LogoutButton
            type="button"
            disabled={isLoggingOut}
            onClick={() => setShowLogoutConfirm(true)}
          >
            로그아웃
          </S.LogoutButton>
          <S.DeleteButton
            type="button"
            onClick={() => {
              if (isPortfolio) {
                setToastMessage("데모에서는 계정을 삭제할 수 없어요.");
                return;
              }
              navigate("/account-delete", { state: { backToPrevious: true } });
            }}
          >
            계정삭제
          </S.DeleteButton>
        </S.BottomActions>

        {sheetType === "gender" && (
          <S.SheetOverlay
            ref={sheetRef}
            aria-label="성별 선택"
            aria-modal="true"
            onCancel={(event) => {
              event.preventDefault();
              closeSheet();
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeSheet();
            }}
          >
            <S.Sheet onClick={(event) => event.stopPropagation()}>
              {toastMessage && (
                <ToastModal
                  isVisible
                  text={toastMessage}
                  onClose={() => setToastMessage("")}
                  showOverlay={false}
                />
              )}
              <S.GenderList>
                {GENDER_OPTIONS.map((option) => (
                  <S.GenderOption
                    key={option.label}
                    type="button"
                    disabled={isSaving}
                    aria-pressed={currentGender === option.value}
                    onClick={() => setGenderDraft(option.value)}
                  >
                    <span>{option.label}</span>
                    {currentGender === option.value && <S.CheckMark />}
                  </S.GenderOption>
                ))}
              </S.GenderList>
              <S.SheetDoneButton type="button" disabled={isSaving} onClick={saveAccount}>
                {isSaving ? "저장 중…" : "완료"}
              </S.SheetDoneButton>
            </S.Sheet>
          </S.SheetOverlay>
        )}

        {sheetType === "birth" && (
          <S.SheetOverlay
            ref={sheetRef}
            aria-label="출생연도 선택"
            aria-modal="true"
            onCancel={(event) => {
              event.preventDefault();
              closeSheet();
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeSheet();
            }}
          >
            <S.Sheet onClick={(event) => event.stopPropagation()}>
              {toastMessage && (
                <ToastModal
                  isVisible
                  text={toastMessage}
                  onClose={() => setToastMessage("")}
                  showOverlay={false}
                />
              )}
              <S.YearPicker>
                {YEAR_OPTIONS.map((year) => (
                  <S.PickerOption
                    key={year}
                    ref={
                      currentBirthYear === year ? selectedYearRef : undefined
                    }
                    type="button"
                    disabled={isSaving}
                    aria-pressed={currentBirthYear === year}
                    $selected={currentBirthYear === year}
                    onClick={(event) => {
                      setBirthYearDraft(year);
                      centerSelectedOption(event.currentTarget);
                    }}
                  >
                    {year}년
                  </S.PickerOption>
                ))}
              </S.YearPicker>
              <S.SheetDoneButton type="button" disabled={isSaving} onClick={saveAccount}>
                {isSaving ? "저장 중…" : "완료"}
              </S.SheetDoneButton>
            </S.Sheet>
          </S.SheetOverlay>
        )}
      </S.Container>
    </>
  );
}
