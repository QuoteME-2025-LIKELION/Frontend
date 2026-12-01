export const PROFILE_IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,image/heic,.jpg,.jpeg,.png,.webp,.gif,.heic";

const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
]);

// 프로필 이미지 업로드 전에 허용 형식과 파일 크기를 검사한다.
export function validateProfileImage(file: Pick<File, "name" | "type" | "size">) {
  // MIME 정보를 제공하지 않는 브라우저에서는 확장자로 사전 검사한다.
  // 실제 파일 형식의 최종 검증은 서버에서 수행한다.
  const isAllowed = file.type
    ? ALLOWED_MIME_TYPES.has(file.type.toLowerCase())
    : /\.(jpe?g|png|webp|gif|heic)$/i.test(file.name);

  if (!isAllowed) return "지원하지 않는 이미지 형식이에요.";
  if (file.size > MAX_PROFILE_IMAGE_BYTES) return "이미지는 최대 5MB예요.";
  return null;
}
