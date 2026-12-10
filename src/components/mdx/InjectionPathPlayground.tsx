'use client';

// @MX:NOTE: 예시 기억 네 장과 상황 버튼. 상황마다 시작·턴·행동 단서 경로 중 어느 것이 어떤 기억을 넣는지 켜 보인다 (agent-memory-injection-timing)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { useState } from 'react';

type Props = { caption?: string };

// 예시 기억. 실제 마루 기억 문장이 아니라 본문의 기억을 일반화한 것이다
const CARDS = [
  { text: '답은 핵심만 짧게 한다', meta: 'load: always · 범위: 전역' },
  { text: '이 프로젝트의 이번 배포 범위는 4건이다', meta: 'load: scope · 범위: 이 프로젝트의 결정' },
  { text: '찾는 일은 하위 에이전트에게 맡긴다', meta: 'load: scope · 범위: 마루 본 세션' },
  { text: '배포 브랜치에는 PR 없이 직접 push한다', meta: 'load: cue · 단서: 배포, 브랜치, act:push' },
];

type Scene = { key: string; label: string; on: number[]; path: string; text: string };

const SCENES: Scene[] = [
  {
    key: 'start',
    label: '하위 세션 시작 (이 프로젝트)',
    on: [0, 1],
    path: '시작',
    text: '늘 넣는 규칙과 범위가 맞는 기억, 이 프로젝트의 결정을 넣는다. 상한 6,000자.',
  },
  {
    key: 'ok',
    label: '사용자 글: "좋아, 확인해보고 알려줘"',
    on: [],
    path: '턴',
    text: '드문 낱말이 겹치지 않아 검색기가 아무것도 넣지 않는다.',
  },
  {
    key: 'ask',
    label: '사용자 글: "배포 브랜치에 바로 push해도 돼?"',
    on: [3],
    path: '턴',
    text: "'배포', '브랜치'가 겹쳐 검색기가 찾는다. 턴당 4건, 1,200자까지.",
  },
  {
    key: 'push',
    label: '에이전트 명령: git push',
    on: [3],
    path: '행동 단서',
    text: 'push 명령을 실행하기 직전에 act:push가 붙은 기억 한 줄을 넣는다.',
  },
  {
    key: 'push2',
    label: '같은 세션에서 git push 한 번 더',
    on: [],
    path: '행동 단서',
    text: '단서 하나는 세션에 한 번만 넣는다.',
  },
  { key: 'ls', label: '에이전트 명령: ls', on: [], path: '행동 단서', text: '단서가 붙지 않은 명령이다.' },
];

export function InjectionPathPlayground({ caption }: Props) {
  const [key, setKey] = useState('start');
  const [pushed, setPushed] = useState(false);
  const s = SCENES.find((x) => x.key === key)!;

  return (
    <figure className="figure card playground">
      <p className="inj__tag mono">예시 기억으로 만든 시뮬레이션</p>
      <div className="inj">
        <ul className="inj__cards" aria-label="예시 기억 네 장. 켜진 카드가 이번에 컨텍스트에 들어간다">
          {CARDS.map((c, i) => {
            const on = s.on.includes(i);
            return (
              <li key={c.text} className={`inj__card${on ? ' is-on' : ''}`} aria-current={on ? 'true' : undefined}>
                <span className="inj__no mono">{i + 1}</span>
                <span>
                  <span className="inj__text">{c.text}</span>
                  <span className="inj__meta mono">{c.meta}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="inj__side">
          <div className="scene__buttons inj__buttons">
            {SCENES.map((x) => (
              <button
                key={x.key}
                type="button"
                className={`mono${x.key === key ? ' is-on' : ''}`}
                aria-pressed={x.key === key}
                disabled={x.key === 'push2' && !pushed}
                onClick={() => {
                  setKey(x.key);
                  if (x.key === 'push') setPushed(true);
                }}
              >
                {x.label}
              </button>
            ))}
            <button
              type="button"
              className="mono inj__reset"
              onClick={() => {
                setKey('start');
                setPushed(false);
              }}
            >
              처음부터
            </button>
          </div>
          <p className="inj__result mono" aria-live="polite">
            <strong>{s.path}</strong> {s.on.length ? `${s.on.map((n) => n + 1).join(', ')}번이 들어간다. ` : '아무것도 들어가지 않는다. '}
            {s.text}
          </p>
        </div>
      </div>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
