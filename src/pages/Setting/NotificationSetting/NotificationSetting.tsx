import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { NotificationSettings as NotificationSettingsType } from "@/api/notificationApi";
import Header from "@/components/Header/Header";
import PageTitle from "@/components/PageTitle/PageTitle";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import {
  useNotificationSettingsQuery,
  useUpdateNotificationSettingsMutation,
} from "@/hooks/queries/useNotificationsQuery";
import useModalDialog from "@/hooks/ui/useModalDialog";
import { getPreferredScrollBehavior } from "@/utils/getPreferredScrollBehavior";

import * as S from "./NotificationSetting.styles";

type SettingKey =
  | "quoteReminderEnabled"
  | "groupEnabled"
  | "tagEnabled"
  | "friendEnabled"
  | "marketingEnabled";

type Meridiem = "오전" | "오후";

function parseReminderTime(value: string | null) {
  const [hour, minute] = (value ?? "10:00").split(":").map(Number);
  return {
    meridiem: (hour < 12 ? "오전" : "오후") as Meridiem,
    hour: hour % 12 || 12,
    minute,
  };
}

function formatReminderTime(time: ReturnType<typeof parseReminderTime>) {
  const hour = (time.hour % 12) + (time.meridiem === "오후" ? 12 : 0);
  return `${hour.toString().padStart(2, "0")}:${time.minute.toString().padStart(2, "0")}`;
}

const DEFAULT_SETTINGS: NotificationSettingsType = {
  groupEnabled: true,
  friendEnabled: true,
  tagEnabled: true,
  pokeEnabled: true,
  likeEnabled: true,
  quoteReminderEnabled: true,
  quoteReminderTime: "10:00",
  marketingEnabled: false,
};

const MASTER_SETTING_KEYS = [
  "groupEnabled",
  "friendEnabled",
  "tagEnabled",
  "pokeEnabled",
  "likeEnabled",
  "quoteReminderEnabled",
] as const;

function getMasterState(settings: NotificationSettingsType, previous: boolean) {
  if (MASTER_SETTING_KEYS.every((key) => settings[key])) return true;
  if (MASTER_SETTING_KEYS.every((key) => !settings[key])) return false;
  return previous;
}

const SETTING_ITEMS: Array<{
  key: SettingKey;
  title: string;
  description?: string;
}> = [
  {
    key: "quoteReminderEnabled",
    title: "오늘의 명언 남기기 알림",
    description: "명언을 작성하지 않았을 때 알림을 보내요.",
  },
  {
    key: "groupEnabled",
    title: "그룹 알림 받기",
    description: "그룹 참여 요청, 그룹 메시지가 변경되었을 때 알림을 보내요.",
  },
  {
    key: "tagEnabled",
    title: "태그 알림 받기",
    description: "누군가 나를 태그했을 때, 태그요청을 받았을 때 알림을 보내요.",
  },
  {
    key: "friendEnabled",
    title: "친구 알림 받기",
    description: "친구가 명언을 올렸을 때 알림을 보내요.",
  },
  {
    key: "marketingEnabled",
    title: "마케팅 정보 수신",
  },
];

const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, index) => index * 5);

export default function NotificationSetting() {
  const navigate = useNavigate();
  const {
    data: settings = DEFAULT_SETTINGS,
    isSuccess: isSettingsReady,
    isError: isSettingsError,
    isFetching: isFetchingSettings,
    dataUpdatedAt,
    refetch: refetchSettings,
  } = useNotificationSettingsQuery();
  const { mutateAsync: updateSettings, isPending } =
    useUpdateNotificationSettingsMutation();
  const [draftSettings, setDraftSettings] =
    useState<NotificationSettingsType>(DEFAULT_SETTINGS);
  const [isAllEnabled, setIsAllEnabled] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const saving = useRef(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const dialogRef = useModalDialog(isTimePickerOpen);
  const [reminderTime, setReminderTime] = useState(() =>
    parseReminderTime(DEFAULT_SETTINGS.quoteReminderTime)
  );

  useEffect(() => {
    setDraftSettings(settings);
    setIsAllEnabled((previous) => getMasterState(settings, previous));
  }, [settings]);

  useEffect(() => {
    if (!isChecking) return;

    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    async function checkSettings() {
      const result = await refetchSettings({ cancelRefetch: false });
      if (!active) return;
      if (result.isSuccess) {
        setDraftSettings(result.data);
        setIsAllEnabled((previous) => getMasterState(result.data, previous));
        setReminderTime(parseReminderTime(result.data.quoteReminderTime));
        setIsChecking(false);
      } else {
        retryTimer = setTimeout(checkSettings, 5000);
      }
    }
    void checkSettings();
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, [isChecking, refetchSettings]);

  const settingsLocked = !isSettingsReady || isPending || isChecking;
  const isInitialLoadError =
    dataUpdatedAt === 0 && isSettingsError && !isFetchingSettings;

  const saveSettings = async (
    nextSettings: NotificationSettingsType,
    successMessage = "알림 설정이 저장되었습니다.",
    master = isAllEnabled
  ) => {
    if (settingsLocked || saving.current) {
      return false;
    }

    const previousSettings = draftSettings;
    const previousMaster = isAllEnabled;
    saving.current = true;
    setDraftSettings(nextSettings);
    setIsAllEnabled(master);

    try {
      const { data: saved } = await updateSettings(nextSettings);
      setDraftSettings(saved);
      setIsAllEnabled(getMasterState(saved, master));
      setToastMessage(successMessage);
      return true;
    } catch (err) {
      setDraftSettings(previousSettings);
      setIsAllEnabled(previousMaster);
      console.error("알림 설정 저장 실패:", err);
      setToastMessage("알림 설정을 저장하지 못했어요.");
      setIsChecking(true);
      return false;
    } finally {
      saving.current = false;
    }
  };

  const handleToggleAll = () => {
    if (settingsLocked) {
      return;
    }

    const nextValue = !isAllEnabled;
    void saveSettings(
      {
        ...draftSettings,
        groupEnabled: nextValue,
        friendEnabled: nextValue,
        tagEnabled: nextValue,
        pokeEnabled: nextValue,
        likeEnabled: nextValue,
        quoteReminderEnabled: nextValue,
        marketingEnabled: draftSettings.marketingEnabled,
      },
      nextValue ? "전체 알림이 켜졌습니다." : "전체 알림이 꺼졌어요.",
      nextValue
    );
  };

  const handleToggleItem = (key: SettingKey) => {
    if (settingsLocked) {
      return;
    }

    if (key !== "marketingEnabled" && !isAllEnabled) {
      setToastMessage("전체 알림이 꺼져있어요.");
      return;
    }

    void saveSettings({
      ...draftSettings,
      [key]: !draftSettings[key],
    });
  };

  const handleReminderRowClick = () => {
    if (settingsLocked) {
      return;
    }

    if (!isAllEnabled) {
      setToastMessage("전체 알림이 꺼져있어요.");
      return;
    }

    setReminderTime(parseReminderTime(draftSettings.quoteReminderTime));
    setIsTimePickerOpen(true);
  };

  const handleReminderDone = async () => {
    if (settingsLocked) {
      return;
    }

    const saved = await saveSettings({
      ...draftSettings,
      quoteReminderEnabled: true,
      quoteReminderTime: formatReminderTime(reminderTime),
    });
    if (saved) {
      setIsTimePickerOpen(false);
    }
  };

  const savedReminderTime = parseReminderTime(draftSettings.quoteReminderTime);
  const reminderTimeText = `${savedReminderTime.meridiem} ${
    savedReminderTime.hour
  }:${savedReminderTime.minute.toString().padStart(2, "0")}`;
  const centerSelectedOption = (element: HTMLButtonElement) => {
    element.scrollIntoView({
      block: "center",
      behavior: getPreferredScrollBehavior(),
    });
  };

  return (
    <>
      <PageTitle title="알림 설정" />
      <S.Container>
        {!isTimePickerOpen && (
          <ToastModal
            isVisible={Boolean(toastMessage)}
            onClose={() => setToastMessage("")}
            text={toastMessage}
            errorMessage={isInitialLoadError ? "알림 설정을 불러오지 못했어요." : ""}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        {isTimePickerOpen && (
          <S.PickerOverlay
            ref={dialogRef}
            aria-label="명언 알림 시간 선택"
            aria-modal="true"
            onCancel={(event) => {
              event.preventDefault();
              if (!isPending) setIsTimePickerOpen(false);
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget && !isPending)
                setIsTimePickerOpen(false);
            }}
          >
            <S.PickerSheet onClick={(event) => event.stopPropagation()}>
              {toastMessage && (
                <ToastModal
                  isVisible={true}
                  text={toastMessage}
                  onClose={() => setToastMessage("")}
                  showOverlay={false}
                  variant="snackbar"
                />
              )}
              <S.PickerGrid>
                <S.PickerColumn role="group" aria-label="오전·오후">
                  {(["오전", "오후"] as Meridiem[]).map((meridiem) => (
                    <S.PickerOption
                      key={meridiem}
                      type="button"
                      disabled={settingsLocked}
                      aria-pressed={reminderTime.meridiem === meridiem}
                      $selected={reminderTime.meridiem === meridiem}
                      onClick={(event) => {
                        setReminderTime((prev) => ({ ...prev, meridiem }));
                        centerSelectedOption(event.currentTarget);
                      }}
                    >
                      {meridiem}
                    </S.PickerOption>
                  ))}
                </S.PickerColumn>
                <S.PickerColumn role="group" aria-label="시">
                  {HOUR_OPTIONS.map((hour) => (
                    <S.PickerOption
                      key={hour}
                      type="button"
                      disabled={settingsLocked}
                      aria-pressed={reminderTime.hour === hour}
                      $selected={reminderTime.hour === hour}
                      onClick={(event) => {
                        setReminderTime((prev) => ({ ...prev, hour }));
                        centerSelectedOption(event.currentTarget);
                      }}
                    >
                      {hour}시
                    </S.PickerOption>
                  ))}
                </S.PickerColumn>
                <S.PickerColumn role="group" aria-label="분">
                  {Array.from(new Set([...MINUTE_OPTIONS, reminderTime.minute]))
                    .sort((a, b) => a - b)
                    .map((minute) => (
                      <S.PickerOption
                        key={minute}
                        type="button"
                        disabled={settingsLocked}
                        aria-pressed={reminderTime.minute === minute}
                        $selected={reminderTime.minute === minute}
                        onClick={(event) => {
                          setReminderTime((prev) => ({ ...prev, minute }));
                          centerSelectedOption(event.currentTarget);
                        }}
                      >
                        {minute.toString().padStart(2, "0")}분
                      </S.PickerOption>
                    ))}
                </S.PickerColumn>
              </S.PickerGrid>
              <S.PickerDoneButton
                type="button"
                disabled={settingsLocked}
                onClick={() => void handleReminderDone()}
              >
                {isChecking ? "확인 중…" : "완료"}
              </S.PickerDoneButton>
            </S.PickerSheet>
          </S.PickerOverlay>
        )}
        <Header
          showBackBtn={true}
          showXBtn={false}
          title="알림 설정"
          backgroundColor="secondary"
          onClickBackBtn={() => navigate("/home")}
        />
        <S.List>
          {dataUpdatedAt === 0 ? (
            !isInitialLoadError && (
              <Spinner inline tone="primary" label="알림 설정을 불러오는 중이에요" />
            )
          ) : (
            <>
              <S.MasterRow
                type="button"
                disabled={settingsLocked}
                onClick={handleToggleAll}
              >
                <S.Title>전체 알림 허용</S.Title>
                <S.Value $active={isAllEnabled}>
                  {isChecking ? "확인 중…" : isAllEnabled ? "On" : "Off"}
                </S.Value>
              </S.MasterRow>
              {SETTING_ITEMS.map((item) => {
                const disabled =
                  settingsLocked ||
                  (item.key !== "marketingEnabled" && !isAllEnabled);
                const isActive = draftSettings[item.key];
                const valueText =
                  item.key === "quoteReminderEnabled" && isActive
                    ? reminderTimeText
                    : isActive
                      ? "On"
                      : "Off";

                return (
                  <S.Row
                    key={item.key}
                    type="button"
                    aria-haspopup={
                      item.key === "quoteReminderEnabled" ? "dialog" : undefined
                    }
                    aria-expanded={
                      item.key === "quoteReminderEnabled"
                        ? isTimePickerOpen
                        : undefined
                    }
                    $disabled={disabled}
                    disabled={disabled}
                    onClick={() =>
                      item.key === "quoteReminderEnabled"
                        ? handleReminderRowClick()
                        : handleToggleItem(item.key)
                    }
                  >
                    <S.TextBox>
                      <S.Title>{item.title}</S.Title>
                      {item.description && (
                        <S.Description>{item.description}</S.Description>
                      )}
                    </S.TextBox>
                    <S.Value $active={isActive} $disabled={disabled}>
                      {valueText}
                    </S.Value>
                  </S.Row>
                );
              })}
            </>
          )}
        </S.List>
      </S.Container>
    </>
  );
}
