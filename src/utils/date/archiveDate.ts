// 브라우저의 현지 날짜를 기준으로 오늘보다 뒤인지 확인한다.
export function isFutureArchiveDate(date: Date, today = new Date()) {
  return (
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() >
    new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  );
}

// 이전 선택일을 새 월에 옮기고 월말이나 오늘을 넘으면 보정한다.
export function getArchiveDateInMonth(
  baseDate: Date,
  year: number,
  month: number,
  today = new Date()
) {
  const lastDate = new Date(year, month + 1, 0).getDate();
  const candidate = new Date(
    year,
    month,
    Math.min(baseDate.getDate(), lastDate)
  );
  return isFutureArchiveDate(candidate, today)
    ? new Date(today.getFullYear(), today.getMonth(), today.getDate())
    : candidate;
}

// 일을 제외하고 대상 월이 현재 월보다 뒤인지 확인한다.
export function isFutureArchiveMonth(date: Date, today = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1).getTime() >
    new Date(today.getFullYear(), today.getMonth(), 1).getTime();
}

// 연도를 바꿀 때 올해의 미래 월은 현재 월로 보정하고 미래 연도는 막는다.
export function getArchiveMonthInYear(baseMonth: Date, year: number, today = new Date()) {
  if (year > today.getFullYear()) return null;
  const month = year === today.getFullYear()
    ? Math.min(baseMonth.getMonth(), today.getMonth())
    : baseMonth.getMonth();
  return new Date(year, month, 1);
}
