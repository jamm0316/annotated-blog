'use client';

// @MX:NOTE: 예시 메시지와 기억 여섯 장으로, 키워드 검색만 쓸 때와 작은 모델이 한 번 더 고를 때 무엇이 전달되는지 재생한다 (recording-decisions-with-ai-agents)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { useState } from 'react';
import { usePlay } from './usePlay';

// 메시지와 기억은 그림을 위해 만든 예시다. 35%·49%·200개·최대 4개는 본문 값이다.
const MESSAGE = '배포 브랜치에 바로 push해도 돼?';
const CARDS: { text: string; words: string[]; need: boolean }[] = [
  { text: '배포 브랜치에는 PR 없이 직접 push한다', words: ['배포', '브랜치', 'push'], need: true },
  { text: '블로그 글은 push하기 전에 빌드를 돌린다', words: ['push'], need: false },
  { text: '이번 배포 범위는 4건이다', words: ['배포'], need: false },
  { text: '브랜치 이름에는 티켓 번호를 넣지 않는다', words: ['브랜치'], need: false },
  { text: '답은 핵심만 짧게 한다', words: [], need: false },
  { text: '회의록은 날짜별로 정리한다', words: [], need: false },
];
const FOUND = CARDS.filter((c) => c.words.length > 0);

const SCENES = [
  {
    pick: false,
    label: '키워드 검색만',
    rate: '35%',
    point: '낱말이 겹치면 지금 필요하지 않은 기억도 함께 전달된다',
  },
  {
    pick: true,
    label: '작은 모델이 한 번 더 고르기',
    rate: '49%',
    point: '작은 모델이 후보에서 지금 필요한 것만 최대 4개까지 고른다',
  },
];

// 1 = 메시지, 2 = 낱말이 겹치는 후보가 켜진다, 3 = 전달
const STEPS = 3;

export function MemoryPickPlayground({ caption }: { caption?: string }) {
  const [pick, setPick] = useState(true);
  const scene = SCENES.find((s) => s.pick === pick)!;
  const { ref, step, play, done } = usePlay<HTMLElement>(STEPS, 1100);
  const sent = pick ? FOUND.filter((c) => c.need) : FOUND;

  return (
    <figure ref={ref} className="figure card playground">
      <div className="scene__buttons">
        {SCENES.map((s) => (
          <button
            key={s.label}
            type="button"
            className={`mono${s.pick === pick ? ' is-on' : ''}`}
            aria-pressed={s.pick === pick}
            onClick={() => {
              setPick(s.pick);
              play();
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className={`mpick__msg${step >= 1 ? ' is-on' : ''}`}>
        <span className="mono">내가 보낸 메시지</span>
        {MESSAGE}
      </p>

      <ul className="mpick__cards" aria-label="예시 기억 여섯 장">
        {CARDS.map((c) => {
          const found = step >= 2 && c.words.length > 0;
          const isSent = done && sent.includes(c);
          const state = isSent ? '전달' : found ? (done ? '고르지 않음' : '후보') : '';
          return (
            <li key={c.text} className={`mpick__card${isSent ? ' is-sent' : found && !done ? ' is-found' : ''}`}>
              <span className="mpick__text">{c.text}</span>
              <span className="mpick__meta mono">
                <span>{c.words.length ? `겹침: ${c.words.join(', ')}` : '겹치는 낱말 없음'}</span>
                <strong>{state}</strong>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mpick__out">
        <p className="mono">에이전트에게 전달된 기억{done ? ` ${sent.length}개` : ''}</p>
        <div className="play__stack">
          <ul className="play__sizer" aria-hidden="true">
            {FOUND.map((c) => (
              <li key={c.text}>{c.text} · 지금은 아님</li>
            ))}
          </ul>
          <ul aria-live="polite">
            {done &&
              sent.map((c) => (
                <li key={c.text}>
                  {c.text} <span className="mono">· {c.need ? '필요' : '지금은 아님'}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <p className="playground__result mono">
        꼭 필요한 기억을 찾은 비율 <strong>{done ? scene.rate : '…'}</strong>
        <span className="mpick__basis">이 예시가 아니라 메시지 200개로 비교한 값</span>
      </p>
      <p className={`scene__point mono${done ? ' is-done' : ''}`}>{scene.point}</p>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
