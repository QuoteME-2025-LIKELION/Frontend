import { useId, useMemo, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import calendarIcon from "@/assets/icons/archive/calendar.svg";
import PageTitle from "@/components/PageTitle/PageTitle";
import ToastModal from "@/components/ToastModal/ToastModal";
import { useImageShare } from "@/hooks/share/useImageShare";
import useModalDialog from "@/hooks/ui/useModalDialog";
import theme from "@/styles/theme";
import { getArchiveDateInMonth, getArchiveMonthInYear, isFutureArchiveDate, isFutureArchiveMonth } from "@/utils/date/archiveDate";
import { formatDateToYYYYMMDD } from "@/utils/date/formatYYYYMMDD";

import * as S from "./Archive.styles";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

function getCalendarDates(monthDate: Date) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDate = new Date(year, month, 1);
  const startDate = new Date(year, month, 1 - firstDate.getDay());
  const lastDay = new Date(year, month + 1, 0).getDate();
  const weekCount = Math.max(5, Math.ceil((firstDate.getDay() + lastDay) / 7));

  return Array.from({ length: weekCount * 7 }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    return date;
  });
}

export default function Archive() {
  const selectedMonthRef = useRef<HTMLButtonElement>(null);
  const pickerYearId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const handleBack = () => {
    if (location.state?.backToPrevious === true) navigate(-1);
    else navigate("/home", { replace: true });
  };
  const selectTab = (tabPath: string) => {
    if (location.pathname === tabPath) return;
    navigate(tabPath, { replace: true, state: location.state });
  };
  const path = location.pathname.split("/").pop();
  const isCalendarTab = path === "archive";
  const hasMonthNavigation = isCalendarTab || path === "my-quotes" || path === "bookmarks";
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const monthDialogRef = useModalDialog(isMonthPickerOpen && hasMonthNavigation, {
    initialFocusRef: selectedMonthRef,
  });

  const calendarDates = useMemo(
    () => getCalendarDates(currentMonth),
    [currentMonth]
  );
  const selectedDateString = formatDateToYYYYMMDD(selectedDate);
  const selectedMonthString = formatDateToYYYYMMDD(currentMonth).slice(0, 7);
  const today = new Date();
  const todayString = formatDateToYYYYMMDD(today);
  const isNextMonthDisabled = isFutureArchiveMonth(
    new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1), today
  );
  const currentMonthText = `${currentMonth.getFullYear()}.${String(
    currentMonth.getMonth() + 1
  ).padStart(2, "0")}`;
  const {
    shareStatus,
    showShareErrorToast,
    executeShare,
    resetShareStatus,
    closeShareErrorToast,
  } = useImageShare();

  const moveMonth = (amount: number) => {
    setCurrentMonth((prev) => {
      const next = new Date(prev.getFullYear(), prev.getMonth() + amount, 1);
      if (isFutureArchiveMonth(next)) return prev;
      setSelectedDate((selected) =>
        getArchiveDateInMonth(selected, next.getFullYear(), next.getMonth())
      );
      return next;
    });
  };

  const movePickerYear = (amount: number) => {
    setCurrentMonth((prev) => {
      const next = getArchiveMonthInYear(prev, prev.getFullYear() + amount);
      if (!next) return prev;
      setSelectedDate((selected) =>
        getArchiveDateInMonth(selected, next.getFullYear(), next.getMonth())
      );
      return next;
    });
  };

  const handleSelectDate = (date: Date) => {
    if (isFutureArchiveDate(date)) return;
    setSelectedDate(date);
    setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  const handleSelectMonth = (month: number) => {
    setCurrentMonth((prev) => {
      const next = new Date(prev.getFullYear(), month - 1, 1);
      if (isFutureArchiveMonth(next)) return prev;
      setSelectedDate((selected) =>
        getArchiveDateInMonth(selected, next.getFullYear(), next.getMonth())
      );
      return next;
    });
    setIsMonthPickerOpen(false);
  };

  return (
    <>
      <PageTitle title="아카이브" />
      <S.Container>
        {shareStatus !== "nothing" && (
          <ToastModal
            isVisible={true}
            onClose={resetShareStatus}
            text={
              shareStatus === "sharing"
                ? "명언 이미지를 저장중입니다."
                : "명언 이미지를 저장했습니다."
            }
            isOnShare={shareStatus === "sharing"}
          />
        )}

        {showShareErrorToast && (
          <ToastModal
            isVisible={showShareErrorToast}
            onClose={closeShareErrorToast}
            text="이미지 저장에 실패했습니다."
          />
        )}
        <S.TopBar>
          <S.HeaderButton
            type="button"
            aria-label="홈으로 돌아가기"
            onClick={handleBack}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15 18L9 12L15 6"
                stroke={theme.colors["grey-950"]}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </S.HeaderButton>
          <S.HeaderTitle>아카이브</S.HeaderTitle>
          <span />
        </S.TopBar>
        {hasMonthNavigation && (
          <S.MonthBar>
            <S.MonthButton
              type="button"
              aria-label="이전 달"
              onClick={() => moveMonth(-1)}
            >
              <svg
                aria-hidden="true"
                focusable="false"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M15 18L9 12L15 6"
                  stroke={theme.colors["grey-950"]}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </S.MonthButton>
            <S.MonthText
              type="button"
              aria-expanded={isMonthPickerOpen}
              aria-haspopup="dialog"
              onClick={() => setIsMonthPickerOpen(true)}
            >
              {currentMonthText}
            </S.MonthText>
            <S.MonthButton
              type="button"
              aria-label="다음 달"
              disabled={isNextMonthDisabled}
              onClick={() => moveMonth(1)}
            >
              <svg
                aria-hidden="true"
                focusable="false"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M9 18L15 12L9 6"
                  stroke={theme.colors["grey-950"]}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </S.MonthButton>
            <S.CalendarButton
              type="button"
              aria-label="월 선택"
              aria-expanded={isMonthPickerOpen}
              aria-haspopup="dialog"
              onClick={() => setIsMonthPickerOpen(true)}
            >
              <img src={calendarIcon} alt="" width={24} height={24} />
            </S.CalendarButton>
          </S.MonthBar>
        )}
        {isCalendarTab && (
          <S.CalendarGrid>
            {WEEKDAYS.map((weekday, index) => (
              <S.Weekday key={weekday} $sunday={index === 0}>
                {weekday}
              </S.Weekday>
            ))}
            {calendarDates.map((date) => {
              const dateString = formatDateToYYYYMMDD(date);
              return (
                <S.DayButton
                  key={dateString}
                  type="button"
                  disabled={isFutureArchiveDate(date)}
                  $outside={date.getMonth() !== currentMonth.getMonth()}
                  $today={dateString === todayString}
                  aria-label={`${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`}
                  aria-pressed={dateString === selectedDateString}
                  aria-current={dateString === todayString ? "date" : undefined}
                  $selected={dateString === selectedDateString}
                  onClick={() => handleSelectDate(date)}
                >
                  {date.getDate()}
                </S.DayButton>
              );
            })}
          </S.CalendarGrid>
        )}
        <S.ContentArea>
          <S.Menu>
            <S.Btn
              onClick={() => selectTab("/archive")}
              aria-current={path === "archive" ? "page" : undefined}
              $active={path === "archive"}
            >
              전체보기
            </S.Btn>
            <S.Btn
              onClick={() => selectTab("/archive/my-quotes")}
              aria-current={path === "my-quotes" ? "page" : undefined}
              $active={path === "my-quotes"}
            >
              나의 명언
            </S.Btn>
            <S.Btn
              onClick={() => selectTab("/archive/bookmarks")}
              aria-current={path === "bookmarks" ? "page" : undefined}
              $active={path === "bookmarks"}
            >
              북마크
            </S.Btn>
          </S.Menu>
          <Outlet context={{ onShare: executeShare, selectedDateString, selectedMonthString }} />
        </S.ContentArea>
        {hasMonthNavigation && isMonthPickerOpen && (
          <S.MonthPickerOverlay
            ref={monthDialogRef}
            aria-label="월 선택"
            aria-describedby={pickerYearId}
            aria-modal="true"
            onCancel={(event) => {
              event.preventDefault();
              setIsMonthPickerOpen(false);
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget)
                setIsMonthPickerOpen(false);
            }}
          >
            <S.MonthPicker onClick={(event) => event.stopPropagation()}>
              <S.PickerHeader>
                <S.MonthButton
                  type="button"
                  aria-label="이전 해"
                  onClick={() => movePickerYear(-1)}
                >
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M15 18L9 12L15 6"
                      stroke={theme.colors["grey-950"]}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </S.MonthButton>
                <S.PickerYear id={pickerYearId} aria-live="polite">
                  {currentMonth.getFullYear()}
                </S.PickerYear>
                <S.MonthButton
                  type="button"
                  aria-label="다음 해"
                  disabled={currentMonth.getFullYear() >= today.getFullYear()}
                  onClick={() => movePickerYear(1)}
                >
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M9 18L15 12L9 6"
                      stroke={theme.colors["grey-950"]}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </S.MonthButton>
              </S.PickerHeader>
              <S.MonthList>
                {MONTHS.map((month) => (
                  <S.MonthOption
                    key={month}
                    ref={
                      month === currentMonth.getMonth() + 1
                        ? selectedMonthRef
                        : undefined
                    }
                    type="button"
                    disabled={isFutureArchiveMonth(new Date(currentMonth.getFullYear(), month - 1, 1), today)}
                    aria-pressed={month === currentMonth.getMonth() + 1}
                    $active={month === currentMonth.getMonth() + 1}
                    onClick={() => handleSelectMonth(month)}
                  >
                    {month}월
                  </S.MonthOption>
                ))}
              </S.MonthList>
            </S.MonthPicker>
          </S.MonthPickerOverlay>
        )}
      </S.Container>
    </>
  );
}
