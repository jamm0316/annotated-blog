'use client';
// @MX:NOTE: 본문 끝(EOF 아래) 좋아요 버튼. /api/like 로 수를 읽고 누르기·취소를 보낸다. 글 페이지와 박물관 두루마리가 함께 쓴다(PostArticle)
// @MX:SPEC: .claude/docs/domains/stats.md

import { useEffect, useState } from 'react';

// @MX:WARN: 키 이름을 바꾸지 않는다
// @MX:REASON: 이 브라우저가 누른 좋아요를 가리키는 번호다. 바꾸면 모든 방문자가 자기가 누른 좋아요를 취소할 수 없게 된다
const CLIENT_KEY = 'evan-log:liker';

type State = { likes: number; liked: boolean };

/** 이 브라우저의 좋아요 번호. 없으면 만들어 둔다. 저장소를 못 쓰면(사생활 보호 모드 등) null */
function clientId(): string | null {
  try {
    let id = localStorage.getItem(CLIENT_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(CLIENT_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

// 숫자는 DB 에 실제로 남은 값이다. 받기 전이나 DB 가 없으면 버튼을 그리지 않는다(지어낸 0 을 보이지 않는다)
export function LikeButton({ slug }: { slug: string }) {
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [pop, setPop] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const client = clientId();
    if (!client) return;
    let alive = true;
    fetch(`/api/like?slug=${encodeURIComponent(slug)}&client=${client}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<State> | null) => {
        if (alive && typeof data?.likes === 'number' && typeof data.liked === 'boolean') {
          setState({ likes: data.likes, liked: data.liked });
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);

  if (!state) return null;

  const toggle = async () => {
    const client = clientId();
    if (!client || busy) return;
    const before = state;
    const liked = !before.liked;
    // 누른 즉시 바꿔 보이고, 서버 값이 오면 그 값으로 맞춘다. 실패하면 되돌린다
    setState({ likes: Math.max(0, before.likes + (liked ? 1 : -1)), liked });
    setPop(liked);
    setNote('');
    setBusy(true);
    try {
      const res = await fetch('/api/like', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ slug, client, liked }),
      });
      const data = (await res.json().catch(() => null)) as (Partial<State> & { error?: string }) | null;
      if (res.ok && typeof data?.likes === 'number' && typeof data.liked === 'boolean') {
        setState({ likes: data.likes, liked: data.liked });
      } else {
        setState(before);
        setNote(data?.error ?? '지금은 기록할 수 없습니다.');
      }
    } catch {
      setState(before);
      setNote('지금은 기록할 수 없습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="post-like mono">
      <button
        type="button"
        className={`post-like__button${state.liked ? ' is-liked' : ''}${pop ? ' is-pop' : ''}`}
        aria-pressed={state.liked}
        aria-label={state.liked ? `좋아요 취소, 지금 ${state.likes}` : `좋아요, 지금 ${state.likes}`}
        onClick={toggle}
        onAnimationEnd={() => setPop(false)}
      >
        <svg className="post-like__heart" width="16" height="16" viewBox="0 0 24 24" aria-hidden>
          <path
            d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"
            fill={state.liked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span>좋아요</span>
        <span className="post-like__count">{state.likes.toLocaleString('ko-KR')}</span>
      </button>
      <span className="post-like__note" aria-live="polite">
        {note}
      </span>
    </div>
  );
}
