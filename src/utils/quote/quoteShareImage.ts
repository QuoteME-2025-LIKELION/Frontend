export interface QuoteShareData {
  date: string;
  content: string;
  authorName: string;
  authorBirthYear?: string | number | null;
  taggedNames?: string[];
}

export const SHARE_IMAGE_SIZE = { width: 1080, height: 1350 } as const;

// 날짜만 있는 입력을 해석할 때 브라우저 시간대로 인해 전날로 밀리는 것을 방지한다.
export function getShareDate(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T| )/.exec(date);
  if (!match) throw new Error("명언 작성일을 확인할 수 없습니다.");
  const [, year, month, day] = match;
  const value = new Date(Number(year), Number(month) - 1, Number(day));
  if (value.getFullYear() !== Number(year) || value.getMonth() !== Number(month) - 1 || value.getDate() !== Number(day)) {
    throw new Error("명언 작성일이 올바르지 않습니다.");
  }
  return {
    month: ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"][value.getMonth()],
    day: String(value.getDate()),
    weekday: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"][value.getDay()],
  };
}

// 유효한 출생연도가 있을 때만 공유 이미지의 작성자 표기에 덧붙인다.
export function getShareAuthor(name: string, birthYear: QuoteShareData["authorBirthYear"]) {
  const year = String(birthYear ?? "");
  return /^\d{4}$/.test(year) && Number(year) >= 1900 && Number(year) <= new Date().getFullYear()
    ? `${name} (${year}~)` : name;
}

// 글자 폭을 기준으로 단어를 줄바꿈하고 긴 단어는 코드포인트 경계에서 나눈다.
export function wrapShareText(text: string, maxWidth: number, measure: (text: string) => number, preferWords = true): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let remaining = Array.from(paragraph.trim());
    if (remaining.length === 0) lines.push("");
    while (remaining.length) {
      let count = 0;
      while (count < remaining.length && measure(remaining.slice(0, count + 1).join("")) <= maxWidth) count++;
      count = Math.max(1, count);
      if (preferWords && count < remaining.length) {
        const space = remaining.slice(0, count + 1).lastIndexOf(" ");
        if (space > 0) count = space;
      }
      lines.push(remaining.slice(0, count).join("").trimEnd());
      remaining = remaining.slice(count);
      while (remaining[0] === " ") remaining.shift();
    }
  }
  return lines;
}

function loadBackground() {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("공유 이미지 배경을 불러오지 못했습니다."));
    image.src = "/images/share/quote-background.png";
  });
}

// 공유 배경에 명언·작성자·태그를 배치해 PNG를 만든다.
export async function createQuoteShareImage(data: QuoteShareData): Promise<Blob> {
  // 저장된 원문은 유지하고, 이미지에서는 입력 개행 대신 폭에 맞춰 다시 줄바꿈한다.
  const content = data.content.replace(/\s+/gu, " ").trim();
  if (!content) throw new Error("공유할 명언이 없습니다.");
  const date = getShareDate(data.date);
  const [background] = await Promise.all([
    loadBackground(),
    document.fonts.load('400 160px "HSBombaram"', `${date.month} ${date.day}`),
    document.fonts.load('500 92px "KoPubWorldBatang"', content),
    document.fonts.load('500 80px "KoPubWorldBatang"', `${data.authorName} ${data.taggedNames?.join(" ") ?? ""} ${date.weekday} QuoteMe “`),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = SHARE_IMAGE_SIZE.width;
  canvas.height = SHARE_IMAGE_SIZE.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("공유 이미지를 생성할 수 없습니다.");
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "top";
  const muted = "rgba(255, 255, 255, 0.75)";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = '500 80px "HSBombaram"';
  ctx.fillText(date.month, 540, 90);
  ctx.fillStyle = muted;
  ctx.font = '500 33px "KoPubWorldBatang"';
  ctx.fillText(date.weekday, 540, 180);
  ctx.fillStyle = "#ffffff";
  ctx.font = '400 160px "HSBombaram"';
  ctx.fillText(date.day, 540, 225);

  ctx.textAlign = "left";
  let fontSize = 92;
  ctx.font = `500 ${fontSize}px "KoPubWorldBatang"`;
  const measureQuote = (text: string) => ctx.measureText(text).width;
  let lines = wrapShareText(content, 952, measureQuote);
  if (lines.length > 3) lines = wrapShareText(content, 952, measureQuote, false);
  while (lines.length > 3 && fontSize > 18) {
    fontSize -= 2;
    ctx.font = `500 ${fontSize}px "KoPubWorldBatang"`;
    lines = wrapShareText(content, 952, measureQuote, false);
  }
  if (lines.length > 3) throw new Error("명언이 너무 길어 공유 이미지에 담을 수 없습니다.");
  const lineHeight = (fontSize * 117) / 92;
  // 마지막 줄의 실제 글자 하단을 구분선에서 64px 위에 고정한다.
  ctx.textBaseline = "alphabetic";
  const descent = ctx.measureText(lines.at(-1) ?? "").actualBoundingBoxDescent || 0;
  const lastBaseline = 993 - 64 - descent;
  const firstBaseline = lastBaseline - (lines.length - 1) * lineHeight;
  if (firstBaseline - fontSize < 430) throw new Error("명언이 너무 길어 공유 이미지에 담을 수 없습니다.");
  lines.forEach((line, index) => ctx.fillText(line, 64, firstBaseline + index * lineHeight));
  ctx.textBaseline = "top";
  ctx.font = '500 140px "KoPubWorldBatang"';
  // 줄 수와 관계없이 명언 첫 줄을 기준으로 같은 간격을 둔다.
  ctx.fillText("“", 64, firstBaseline - fontSize - 130);

  ctx.strokeStyle = muted;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 993);
  ctx.lineTo(1016, 993);
  ctx.stroke();
  ctx.fillStyle = muted;
  ctx.font = '500 33px "KoPubWorldBatang"';
  const author = getShareAuthor(data.authorName, data.authorBirthYear);
  const tags = data.taggedNames?.length ? `with ${data.taggedNames.join(", ")}` : "";
  const measure = (text: string) => ctx.measureText(text).width;
  // 양쪽 문구가 긴 경우 태그를 다음 행으로 내려 겹치지 않게 한다.
  const authorLines = wrapShareText(author, 952, measure);
  authorLines.forEach((line, index) => ctx.fillText(line, 64, 1038 + index * 45));
  if (tags) {
    const sameRow = authorLines.length === 1 && measure(author) + measure(tags) + 48 <= 952;
    let tagSize = 35;
    let tagLines: string[];
    let tagsFit: boolean;
    const top = sameRow ? 1038 : 1038 + authorLines.length * 45 + 12;
    do {
      tagSize = Math.max(18, tagSize - 2);
      ctx.font = `500 ${tagSize}px "KoPubWorldBatang"`;
      tagLines = wrapShareText(tags, 952, (text) => ctx.measureText(text).width);
      tagsFit = top + tagLines.length * tagSize * 1.35 <= 1210;
    } while (!tagsFit && tagSize > 18);
    if (!tagsFit) {
      throw new Error("태그가 너무 많아 공유 이미지에 담을 수 없습니다.");
    }
    ctx.textAlign = "right";
    tagLines.forEach((line, index) => ctx.fillText(line, 1016, top + index * tagSize * 1.35));
  }
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = '500 36px "KoPubWorldBatang"';
  ctx.fillText("QuoteMe", 540, 1254);
  return new Promise((resolve, reject) => canvas.toBlob(
    (blob) => blob ? resolve(blob) : reject(new Error("공유 이미지 저장에 실패했습니다.")), "image/png"
  ));
}
