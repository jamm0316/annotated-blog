'use client';
// @MX:NOTE: 글 페이지 아래 댓글 칸(giscus). 화면 가까이 오면 불러오고, 사이트 테마가 바뀌면 iframe 테마도 바꾼다
// @MX:SPEC: .claude/docs/domains/comments.md

import { useEffect, useRef } from 'react';
import { GISCUS } from '@/lib/comments';

const ORIGIN = 'https://giscus.app';

/** 사이트 테마에 맞는 giscus 테마 주소. 지금 사이트에서 내려받아 미리보기·로컬에서도 같은 색을 쓴다 */
function themeUrl(): string {
  const light = document.documentElement.dataset.theme === 'light';
  return `${location.origin}/giscus/${light ? 'light' : 'dark'}.css`;
}

// slug 로 토론을 찾는다(mapping specific, strict). 주소가 아니라 slug 를 쓰므로 도메인·쿼리가 바뀌어도 같은 토론이 열린다
export function Comments({ slug }: { slug: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const script = document.createElement('script');
    script.src = `${ORIGIN}/client.js`;
    script.async = true;
    script.crossOrigin = 'anonymous';
    const attrs: Record<string, string> = {
      'data-repo': GISCUS.repo,
      'data-repo-id': GISCUS.repoId,
      'data-category': GISCUS.category,
      'data-category-id': GISCUS.categoryId,
      'data-mapping': 'specific',
      'data-term': slug,
      'data-strict': '1',
      // 글 반응은 좋아요 버튼이 맡는다. 댓글마다 다는 반응은 giscus 안에 그대로 있다
      'data-reactions-enabled': '0',
      'data-emit-metadata': '0',
      'data-input-position': 'bottom',
      'data-theme': themeUrl(),
      'data-lang': 'ko',
      'data-loading': 'lazy',
    };
    for (const [key, value] of Object.entries(attrs)) script.setAttribute(key, value);
    el.replaceChildren(script);

    // 테마 버튼(ThemeToggle)은 <html data-theme> 만 바꾼다. 그 변화를 보고 iframe 에 새 테마를 알린다
    const observer = new MutationObserver(() => {
      const frame = el.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
      frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme: themeUrl() } } }, ORIGIN);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      observer.disconnect();
      el.replaceChildren();
    };
  }, [slug]);

  return (
    <section className="post-comments" aria-label="댓글">
      <p className="mono post-comments__label">댓글 · GitHub 계정으로 남깁니다</p>
      <div ref={box} className="post-comments__frame" />
    </section>
  );
}
