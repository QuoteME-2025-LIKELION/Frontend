// 긴 명언은 가운데까지의 마지막 공백에서 나누며, 공백이 없으면 가운데에서 나눈다.
export function splitHomeQuote(content: string): [string, string] {
  const displayText = content.replace(/\s+/gu, " ").trim();
  const points = Array.from(displayText);
  if (points.length <= 10) return [displayText, ""];

  const middle = Math.floor(points.length / 2);
  const space = points.slice(0, middle + 1).lastIndexOf(" ");
  return space > 0
    ? [points.slice(0, space).join(""), points.slice(space + 1).join("")]
    : [points.slice(0, middle).join(""), points.slice(middle).join("")];
}
