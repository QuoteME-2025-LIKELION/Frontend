// 프로필 사진이 없을 때 공용 남색 Q 이미지를 표시한다.
export default function DefaultProfileImage({ size = 80 }: { size?: number }) {
  return (
    <img
      src="/favicons/favicon-96x96.png"
      width={size}
      height={size}
      style={{ borderRadius: "50%", display: "block" }}
      alt=""
      aria-hidden="true"
    />
  );
}
