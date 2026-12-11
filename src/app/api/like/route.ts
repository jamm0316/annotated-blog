// @MX:NOTE: 글 좋아요. GET 은 좋아요 수와 이 브라우저가 눌렀는지, POST 는 누르기·취소를 기록한다(LikeButton)
// @MX:SPEC: .claude/docs/domains/stats.md
import { db, ensureSchema, foreignOrigin, isBot, kstDay, likerHash, visitorHash } from '@/lib/db';
import { getPosts } from '@/lib/posts';

/** 브라우저가 crypto.randomUUID() 로 만든 번호만 받는다. 아무 문자열이나 쌓이지 않게 한다 */
const CLIENT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * 같은 사람(IP·브라우저 하루 해시)이 한 글에 하루 동안 새로 남길 수 있는 좋아요 수.
 * 브라우저 번호는 저장소를 지우면 새로 생기므로, 반복해서 숫자를 부풀리는 것을 이 문턱으로 막는다.
 * 한 집·한 사무실에서 여러 사람이 같은 IP 로 누를 수 있어 1 이 아니라 3 으로 둔다.
 */
const PER_VISITOR_DAY = 3;

type Body = { slug?: unknown; client?: unknown; liked?: unknown };

const isLive = (slug: string) => getPosts().some((p) => p.slug === slug);

async function count(sql: NonNullable<ReturnType<typeof db>>, slug: string, liker: string) {
  const [row] = await sql<{ likes: number; liked: boolean }[]>`
    select count(*)::int as likes, coalesce(bool_or(liker = ${liker}), false) as liked
    from post_likes where slug = ${slug}`;
  return { likes: row?.likes ?? 0, liked: row?.liked ?? false };
}

// @MX:ANCHOR: GET /api/like?slug=&client= · 응답 { likes, liked } | { error } 계약
// @MX:REASON: LikeButton 이 이 모양으로 읽는다. likes = 그 글에 지금 남아 있는 좋아요 수
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const slug = params.get('slug') ?? '';
  const client = params.get('client') ?? '';
  if (!isLive(slug)) return Response.json({ error: '없는 글입니다.' }, { status: 400 });
  if (!CLIENT.test(client)) return Response.json({ error: '잘못된 요청입니다.' }, { status: 400 });
  const sql = db();
  if (!sql) return Response.json({ error: '좋아요를 쓰지 않는 환경입니다.' }, { status: 503 });
  try {
    await ensureSchema(sql);
    // 브라우저마다 liked 가 달라 CDN 에 두지 않는다
    return Response.json(await count(sql, slug, likerHash(client)), { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('[like]', error);
    return Response.json({ error: '지금은 읽을 수 없습니다.' }, { status: 502 });
  }
}

// @MX:ANCHOR: POST /api/like 요청 { slug, client, liked } · 응답 { likes, liked } | { error } 계약
// @MX:REASON: LikeButton 이 이 모양으로 보낸다. liked=true 는 누르기, false 는 취소. 같은 값을 다시 보내도 결과가 같다
export async function POST(request: Request) {
  if (foreignOrigin(request)) return Response.json({ error: '허용되지 않은 요청입니다.' }, { status: 403 });
  let body: Body = {};
  try {
    body = (await request.json()) as Body;
  } catch {}
  const slug = typeof body.slug === 'string' ? body.slug : '';
  const client = typeof body.client === 'string' ? body.client : '';
  if (!isLive(slug)) return Response.json({ error: '없는 글입니다.' }, { status: 400 });
  if (!CLIENT.test(client) || typeof body.liked !== 'boolean') {
    return Response.json({ error: '잘못된 요청입니다.' }, { status: 400 });
  }
  if (isBot(request)) return Response.json({ error: '허용되지 않은 요청입니다.' }, { status: 403 });
  const sql = db();
  if (!sql) return Response.json({ error: '좋아요를 쓰지 않는 환경입니다.' }, { status: 503 });
  const liker = likerHash(client);
  try {
    await ensureSchema(sql);
    if (body.liked) {
      const day = kstDay();
      const visitor = visitorHash(request, day);
      const [{ n }] = await sql<{ n: number }[]>`
        select count(*)::int as n from post_likes
        where slug = ${slug} and day = ${day} and visitor = ${visitor} and liker <> ${liker}`;
      if (n >= PER_VISITOR_DAY) return Response.json({ error: '오늘은 더 누를 수 없습니다.' }, { status: 429 });
      await sql`
        insert into post_likes (slug, liker, day, visitor) values (${slug}, ${liker}, ${day}, ${visitor})
        on conflict do nothing`;
    } else {
      await sql`delete from post_likes where slug = ${slug} and liker = ${liker}`;
    }
    return Response.json(await count(sql, slug, liker));
  } catch (error) {
    console.error('[like]', error);
    return Response.json({ error: '지금은 기록할 수 없습니다.' }, { status: 502 });
  }
}
