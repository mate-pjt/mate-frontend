import { NewsDetailFrame } from "@/components/news/news-detail-frame";

export default function NewsDetailNotFound() {
  return (
    <NewsDetailFrame>
      <h1 className="type-heading-3 text-grayscale-800">메이트 소식을 찾을 수 없어요.</h1>
      <p className="mt-3 type-body-3 text-grayscale-700">주소가 올바른지 확인하거나 소식 목록을 이용해 주세요.</p>
    </NewsDetailFrame>
  );
}
