import { useEffect } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

import ToastModal from "@/components/ToastModal/ToastModal";
import useModalDialog from "@/hooks/ui/useModalDialog";
import { getPreferredScrollBehavior } from "@/utils/getPreferredScrollBehavior";

import * as S from "./NotificationSetting.styles";

export type ReminderTime = {
  meridiem: "오전" | "오후";
  hour: number;
  minute: number;
};

const MERIDIEM_OPTIONS = ["오전", "오후"] as const;
const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, index) => index * 5);

interface PickerColumnProps<T extends string | number> {
  label: string;
  options: readonly T[];
  selected: T;
  disabled: boolean;
  onSelect: (value: T) => void;
  renderOption: (value: T) => ReactNode;
}

// 선택한 항목을 열 중앙에 맞추고 모션 감소 설정을 반영한다.
function PickerColumn<T extends string | number>({
  label,
  options,
  selected,
  disabled,
  onSelect,
  renderOption,
}: PickerColumnProps<T>) {
  return (
    <S.PickerColumn role="group" aria-label={label}>
      {options.map((option) => (
        <S.PickerOption
          key={option}
          type="button"
          disabled={disabled}
          aria-pressed={selected === option}
          $selected={selected === option}
          onClick={(event) => {
            onSelect(option);
            event.currentTarget.scrollIntoView({
              block: "center",
              behavior: getPreferredScrollBehavior(),
            });
          }}
        >
          {renderOption(option)}
        </S.PickerOption>
      ))}
    </S.PickerColumn>
  );
}

interface ReminderTimePickerProps {
  value: ReminderTime;
  onChange: Dispatch<SetStateAction<ReminderTime>>;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  onToastClose: () => void;
  toastMessage: string;
  isPending: boolean;
  isChecking: boolean;
  disabled: boolean;
}

// 알림 시간을 선택하고 저장 상태와 오류를 시트 안에서 표시한다.
export default function ReminderTimePicker({
  value,
  onChange,
  onClose,
  onConfirm,
  onToastClose,
  toastMessage,
  isPending,
  isChecking,
  disabled,
}: ReminderTimePickerProps) {
  const dialogRef = useModalDialog();
  // 서버에 저장된 분 값이 5분 단위 밖이어도 선택 목록에 남긴다.
  const minuteOptions = [...new Set([...MINUTE_OPTIONS, value.minute])].sort(
    (first, second) => first - second
  );

  useEffect(() => {
    // 모달이 열린 뒤 선택 항목을 재고 시트가 아닌 각 열만 움직인다.
    const frame = window.requestAnimationFrame(() => {
      const selectedOptions = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
        'button[aria-pressed="true"]'
      );
      selectedOptions?.forEach((option) => {
        const column = option.parentElement;
        if (!column) return;
        const optionRect = option.getBoundingClientRect();
        const columnRect = column.getBoundingClientRect();
        column.scrollTop +=
          optionRect.top - columnRect.top + (optionRect.height - columnRect.height) / 2;
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dialogRef]);

  return (
    <S.PickerOverlay
      ref={dialogRef}
      aria-label="명언 알림 시간 선택"
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose();
      }}
    >
      <S.PickerSheet onClick={(event) => event.stopPropagation()}>
        {toastMessage && (
          <ToastModal
            isVisible
            text={toastMessage}
            onClose={onToastClose}
            showOverlay={false}
            variant="snackbar"
          />
        )}
        <S.PickerGrid>
          <PickerColumn
            label="오전·오후"
            options={MERIDIEM_OPTIONS}
            selected={value.meridiem}
            disabled={disabled}
            onSelect={(meridiem) =>
              onChange((previous) => ({ ...previous, meridiem }))
            }
            renderOption={(meridiem) => meridiem}
          />
          <PickerColumn
            label="시"
            options={HOUR_OPTIONS}
            selected={value.hour}
            disabled={disabled}
            onSelect={(hour) => onChange((previous) => ({ ...previous, hour }))}
            renderOption={(hour) => `${hour}시`}
          />
          <PickerColumn
            label="분"
            options={minuteOptions}
            selected={value.minute}
            disabled={disabled}
            onSelect={(minute) =>
              onChange((previous) => ({ ...previous, minute }))
            }
            renderOption={(minute) => `${minute.toString().padStart(2, "0")}분`}
          />
        </S.PickerGrid>
        <S.PickerDoneButton
          type="button"
          disabled={disabled}
          onClick={() => void onConfirm()}
        >
          {isChecking ? "확인 중…" : "완료"}
        </S.PickerDoneButton>
      </S.PickerSheet>
    </S.PickerOverlay>
  );
}
