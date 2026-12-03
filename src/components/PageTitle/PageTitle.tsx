import VisuallyHidden from "@/components/VisuallyHidden/VisuallyHidden";

interface PageTitleProps {
  title: string;
  heading?: boolean;
}

// 문서 제목을 설정하고 화면에 제목이 없을 때 숨김 제목을 제공한다.
export default function PageTitle({ title, heading = false }: PageTitleProps) {
  return (
    <>
      <title>{`${title} - Quote Me`}</title>
      {heading && <VisuallyHidden as="h1">{title}</VisuallyHidden>}
    </>
  );
}
