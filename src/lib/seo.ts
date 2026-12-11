// @MX:NOTE: 검색엔진용 구조화 데이터(schema.org JSON-LD). 글 페이지는 BlogPosting, 첫 화면은 WebSite·Person
// @MX:SPEC: .claude/docs/domains/shell.md
import type { PostMeta } from '@/lib/posts';
import { AUTHOR, SITE_DESCRIPTION, SITE_NAME, SITE_URL, postUrl } from '@/lib/site';

const person = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#author`,
  name: AUTHOR.name,
  url: AUTHOR.url,
  sameAs: AUTHOR.sameAs,
};

/** 첫 화면: 사이트와 글쓴이 */
export function siteLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: 'ko',
        author: { '@id': person['@id'] },
      },
      person,
    ],
  };
}

// 날짜는 frontmatter 의 date 하나뿐이라 수정일(dateModified)도 같은 값을 쓴다. 지어낸 수정일을 넣지 않는다
/** 글 페이지: BlogPosting. 이미지는 글마다 만드는 링크 미리보기 카드(opengraph-image) */
export function postLd(post: PostMeta) {
  const url = postUrl(post.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    description: post.summary || post.description,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: post.lang,
    keywords: post.tags.join(', '),
    articleSection: post.category === 'book' ? '독후감' : '기술 노트',
    image: `${url}/opengraph-image`,
    author: person,
    publisher: person,
    isPartOf: { '@type': 'Blog', '@id': `${SITE_URL}/#blog`, name: SITE_NAME, url: SITE_URL },
  };
}

// @MX:WARN: JSON 을 <script> 에 넣을 때 '<' 를 < 로 바꾼다
// @MX:REASON: 글 제목·요약에 '</script>' 같은 글자가 들어가면 태그가 거기서 끝나 HTML 이 깨지거나 스크립트가 끼어든다
export function ldJson(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
