// 존재하는 날짜를 나타내는 연-월-일 문자열만 피드 경로에 허용한다.
export function getNotificationQuoteDate(quoteDate: string | null | undefined) {
  const date = quoteDate;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    return null;
  }

  return date;
}

// 알림 날짜가 유효하면 해당 날짜의 피드로, 없으면 오늘 피드로 연결한다.
export function getNotificationFeedPath(quoteDate: string | null | undefined) {
  const date = getNotificationQuoteDate(quoteDate);
  return date ? `/home/${date}` : "/home";
}
