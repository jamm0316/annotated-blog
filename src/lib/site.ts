// @MX:NOTE: 사이트 절대 주소·이름·글쓴이. sitemap·robots·RSS·OG 이미지·metadataBase·구조화 데이터(JSON-LD)가 함께 쓴다
// @MX:SPEC: .claude/docs/domains/shell.md

// Vercel 이 빌드 때 넣어 주는 운영 도메인을 쓴다. 미리보기 배포에서도 운영 주소를 가리킨다(검색엔진·RSS 는 운영 주소만 알아야 한다)
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || 'evan-log.vercel.app';

export const SITE_URL = `https://${host}`;
export const SITE_NAME = 'evan.log';
export const SITE_DESCRIPTION = '백엔드 개발자 Evan 의 기술 노트와 독후감';

/** /posts/<slug> 의 절대 주소 */
export function postUrl(slug: string): string {
  return `${SITE_URL}/posts/${slug}`;
}

/** 글쓴이. 메타데이터 authors 와 구조화 데이터(JSON-LD)의 author 가 함께 쓴다. 사이트 바닥글의 링크와 같은 주소다 */
export const AUTHOR = {
  name: 'Evan',
  url: 'https://github.com/jamm0316',
  sameAs: ['https://github.com/jamm0316', 'https://medium.com/@evanbackeng'],
} as const;

/**
 * 페이지마다 alternates 에 다시 넣는 RSS 링크.
 * Next 는 자식 페이지가 alternates 를 주면 레이아웃의 alternates 를 통째로 바꾸므로, canonical 을 다는 페이지는 이 값을 함께 넣는다
 */
export const RSS_ALTERNATE = { 'application/rss+xml': [{ url: '/feed.xml', title: SITE_NAME }] };
