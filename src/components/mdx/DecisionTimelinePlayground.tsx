'use client';

// @MX:NOTE: 결정이 나온 시각·기록된 시각·질문받은 시각을 세 레인 시간축에 찍고, 수정 전/후 장면을 재생한다 (agent-memory-injection-timing)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { useState } from 'react';
import { usePlay } from './usePlay';

type Props = { caption?: string };

// 시각은 12월 8일 0시부터 센 시간(h). 본문에 있는 시각만 쓴다.
// 사건이 끝쪽에 몰려 있어 구간마다 비율을 다르게 둔다: 8일 하루 10%, 9일 0시~10일 9시 45%, 10일 9시~12시 45%.
const SEG: [number, number, number, number][] = [
  [0, 24, 0, 10],
  [24, 57, 10, 55],
  [57, 60, 55, 100],
];
const x = (h: number) => {
  const [a, b, p, q] = SEG.find(([a, b]) => h >= a && h <= b) ?? SEG[SEG.length - 1];
  return p + ((h - a) / (b - a)) * (q - p);
};
const TICKS: [number, string][] = [
  [0, '8일'],
  [24, '9일'],
  [57, '10일 9시'],
  [60, '12시'],
];

const LANES = ['마루 본 세션', '기록 (기억 파일·설계 문서)', '하위 세션'];
const SHORT = ['본 세션', '기록', '하위 세션'];

type Ev = { lane: number; h: number; time: string; label: string };

const BEFORE: Ev[] = [
  { lane: 2, h: 0, time: '12월 8일', label: '하위 세션 시작. 이때의 기억을 주입받음' },
  { lane: 0, h: 35.75, time: '12월 9일 11:45', label: '배포할 작업 4건을 정함' },
  { lane: 1, h: 57 + 25 / 60, time: '12월 10일 09:25', label: '기억 파일에 적힘' },
  { lane: 2, h: 59.1, time: '12월 10일 11:06', label: '재개한 세션에 질문 → 3건만 답함' },
  { lane: 1, h: 59 + 32 / 60, time: '12월 10일 11:32', label: '설계 문서에 적힘' },
];
// 수정 후에는 새 시각을 만들지 않는다. 화살표 끝은 '다음 글/재개 때' 라벨로만 표시한다
const AFTER: Ev[] = [
  BEFORE[0],
  BEFORE[1],
  { lane: 1, h: 35.75, time: '12월 9일 11:45 (같은 턴)', label: '같은 턴에 maru decide로 설계 문서에 적힘' },
  { lane: 2, h: -1, time: '다음 글/재개 때', label: '다음 사용자 글이나 재개 때 변경분 훅이 바뀐 결정만 넣음' },
];

const SCENES = [
  { key: 'before', label: '수정 전', events: BEFORE },
  { key: 'after', label: '수정 후', events: AFTER },
] as const;

export function DecisionTimelinePlayground({ caption }: Props) {
  const [key, setKey] = useState<'before' | 'after'>('before');
  const [active, setActive] = useState<number | null>(null);
  const events = SCENES.find((s) => s.key === key)!.events;
  const { ref, step, play, done } = usePlay<HTMLElement>(events.length, 600);
  const after = key === 'after';
  // 수정 후 화살표 끝: 결정 점 바로 오른쪽. 시각이 아니라 순서만 뜻한다
  const arriveX = x(35.75) + 9;
  const pos = (e: Ev) => (e.h < 0 ? arriveX : x(e.h));
  const gapFrom = x(35.75);
  const gapTo = x(57 + 25 / 60);
  const askX = x(59.1);

  return (
    <figure ref={ref} className="figure card playground">
      <div className="scene__buttons">
        {SCENES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`mono${s.key === key ? ' is-on' : ''}`}
            aria-pressed={s.key === key}
            onClick={() => {
              setKey(s.key);
              setActive(null);
              play();
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        className="tl mono"
        role="img"
        aria-label={
          after
            ? '수정 후: 12월 9일 11시 45분에 정한 결정이 같은 턴에 설계 문서에 적히고, 다음 사용자 글이나 재개 때 변경분 훅이 하위 세션에 넣는다'
            : '수정 전: 12월 9일 11시 45분에 정한 결정이 약 22시간 뒤인 12월 10일 9시 25분에야 기억 파일에 적혔고, 재개 때는 다시 주입하지 않아 11시 6분 질문에 3건만 답했다'
        }
      >
        {LANES.map((name, lane) => (
          <div key={name} className="tl__lane">
            <span className="tl__name">{name}</span>
            <span className="tl__track">
              {lane === 1 && !after && step >= 3 && (
                <span className="tl__gap" style={{ left: `${gapFrom}%`, width: `${gapTo - gapFrom}%` }}>
                  <span>약 22시간 동안 어디에도 적히지 않음</span>
                </span>
              )}
              {events.map((e, i) =>
                e.lane === lane && i < step ? (
                  <button
                    key={`${key}-${i}`}
                    type="button"
                    className={`tl__dot${active === i ? ' is-active' : ''}${e.h < 0 ? ' tl__dot--arrive' : ''}`}
                    style={{ left: `${pos(e)}%` }}
                    aria-label={`${e.time}: ${e.label}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                  />
                ) : null,
              )}
              {lane === 2 && after && step >= 4 && (
                <span className="tl__arrive" style={{ left: `${arriveX}%` }}>
                  다음 글/재개 때
                </span>
              )}
              {lane === 2 && !after && step >= 4 && (
                <span className="tl__x" style={{ left: `${askX}%` }} aria-hidden="true">
                  ✕
                </span>
              )}
            </span>
          </div>
        ))}
        {/* 레인 사이 연결선: 레인 2(가운데) 점에서 레인 3(아래) 점으로 */}
        <svg className="tl__link" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {!after && step >= 4 && (
            <line x1={gapTo} y1={50} x2={askX} y2={83} className="tl__line tl__line--dash" vectorEffect="non-scaling-stroke" />
          )}
          {after && step >= 4 && (
            <line x1={gapFrom} y1={50} x2={arriveX} y2={83} className="tl__line" vectorEffect="non-scaling-stroke" />
          )}
        </svg>
        <div className="tl__axis">
          <span className="tl__name" />
          <span className="tl__track">
            {TICKS.map(([h, t]) => (
              <span key={t} style={{ left: `${x(h)}%` }}>
                {t}
              </span>
            ))}
          </span>
        </div>
      </div>

      <ol className="tl__log mono" aria-live="polite">
        {events.map((e, i) => (
          <li key={`${key}-${i}`} className={`${i < step ? 'is-on' : ''}${active === i ? ' is-active' : ''}`}>
            <span>{e.time}</span> {SHORT[e.lane]} · {e.label}
          </li>
        ))}
      </ol>
      <p className={`scene__point mono${done ? ' is-done' : ''}`}>
        {after
          ? '결정은 같은 턴에 설계 문서에 적히고, 실행 중인 하위 세션에는 다음 글이나 재개 때 바뀐 결정만 들어간다'
          : '재개 때는 다시 주입하지 않아, 이미 적힌 기억 파일도 하위 세션에 닿지 못했다'}
      </p>
      <p className="tl__note mono">시간축은 구간마다 비율이 다르다. 사건이 몰린 12월 10일 오전을 넓게 그렸다.</p>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
