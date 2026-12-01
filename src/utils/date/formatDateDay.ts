// 아카이브 날짜를 월/일과 요일로 나눈다.
export function formatDateDay(isoString: string): {
  date: string;
  day: string;
} {
  const dateObj = new Date(isoString);

  // MM/DD 형식으로 포맷팅
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(dateObj.getDate()).padStart(2, "0");
  const formattedDate = `${month}/${dayOfMonth}`;

  // 요일 계산
  const days = [
    "일요일",
    "월요일",
    "화요일",
    "수요일",
    "목요일",
    "금요일",
    "토요일",
  ];
  const dayOfWeek = days[dateObj.getDay()];

  return {
    date: formattedDate,
    day: dayOfWeek,
  };
}
