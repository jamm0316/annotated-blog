// @MX:NOTE: 글 페이지 라우트(/posts/[slug]). 정적 생성, 목차·본문·댓글·이어서 읽기를 놓는다
// @MX:SPEC: .claude/docs/domains/posts.md

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Comments } from '@/components/Comments';
import { NextNav } from '@/components/NextNav';
import { PostArticle } from '@/components/PostArticle';
import { Toc } from '@/components/Toc';
import { commentsEnabled } from '@/lib/comments';
import { formatDate, getNeighbours, getPost, getPosts } from '@/lib/posts';
import { ldJson, postLd } from '@/lib/seo';
import { AUTHOR, RSS_ALTERNATE, SITE_NAME, postUrl } from '@/lib/site';

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

// @MX:WARN: 박물관 두루마리 라우트(app/museum/@reader/read/[slug])에는 이 값을 옮기지 않는다
// @MX:REASON: 그쪽에서 false 면 컴파일 뒤 더한 새 글이 404 가 되어 두루마리가 뜨지 않던 버그가 있었다
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<'/posts/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = postUrl(slug);
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    // 박물관 두루마리(/museum/read/<slug>)도 이 주소를 canonical 로 가리킨다
    alternates: { canonical: url, types: RSS_ALTERNATE },
    openGraph: {
      type: 'article',
      url,
      siteName: SITE_NAME,
      locale: post.lang === 'en' ? 'en_US' : 'ko_KR',
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [AUTHOR.url],
      section: post.category === 'book' ? '독후감' : '기술 노트',
      tags: post.tags,
    },
  };
}

export default async function PostPage({ params }: PageProps<'/posts/[slug]'>) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const neighbours = getNeighbours(slug);

  return (
    <>
      {/* 검색엔진용 구조화 데이터(BlogPosting). 화면에는 보이지 않는다 */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(postLd(post)) }} />
      <div className="post-shell">
        <aside className="post-shell__toc">
          <Toc />
        </aside>
        <PostArticle post={post} />
        {/* 댓글은 글 페이지에만 둔다. 박물관 두루마리에는 넣지 않는다(comments 도메인) */}
        {commentsEnabled && <Comments slug={post.slug} />}
      </div>

      {neighbours.length > 0 && (
        <NextNav
          items={neighbours.map(({ post: p, reason }) => ({
            slug: p.slug,
            title: p.title,
            description: p.description,
            date: formatDate(p.date),
            reason,
          }))}
        />
      )}
    </>
  );
}
