// 현지 날짜를 API 조회에 사용하는 연-월-일 형식으로 변환한다.
export const formatDateToYYYYMMDD = (date: Date): string => {
  const year = date.getFullYear();
  // month는 0부터 시작하므로 +1 후 두 자리로 패딩
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};
