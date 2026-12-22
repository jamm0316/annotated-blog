'use client';

// @MX:NOTE: 결정이 뒤집힐 때 문서에 무엇이 남는지 세 가지 기록 방식으로 재생해, 지금 기준과 바뀐 이유를 찾을 수 있는지 비교한다 (recording-decisions-with-ai-agents)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { useState } from 'react';
import { usePlay } from './usePlay';

// 문장은 본문의 D-8, D-10 예시와 같다. 본문을 바꾸면 여기도 같이 바꾼다.
const D8 = '첫 수집 대상은 사이트 A의 목록이다';
const D10 = '첫 수집 대상은 여섯 곳의 공식 페이지다';
const WHY = '사이트 A의 약관이 사전 허락 없는 자동 수집을 금지하기 때문이다';

type Key = 'latest' | 'all' | 'mark';

// steps: 1 = D-8 이 적힌다, 2 = 결정이 바뀐다, 3 = 문서가 바뀐다, (mark 만 4 = 선이 그려진다), 마지막 = 두 질문의 답
const SCENES: { key: Key; label: string; steps: number; now: string; why: string; point: string }[] = [
  {
    key: 'latest',
    label: '최신 내용만 남기기',
    steps: 4,
    now: '분명하다',
    why: '알기 어렵다',
    point: '기준은 한 줄로 남지만 이전 결정과 이유는 문서에서 사라진다',
  },
  {
    key: 'all',
    label: '모두 쌓아 두기',
    steps: 4,
    now: '다시 확인해야 한다',
    why: '흔적은 남는다',
    point: '두 줄 가운데 어느 쪽이 지금 유효한지 표시가 없다',
  },
  {
    key: 'mark',
    label: "'대체됨' 표시하기",
    steps: 5,
    now: 'D-10',
    why: 'D-10에 적힌 이유',
    point: '표시가 없는 줄이 기준이고, 표시를 따라가면 이유가 나온다',
  },
];

function Lines({ scene, step }: { scene: Key; step: number }) {
  const changed = step >= 3;
  if (scene === 'latest' && changed) {
    return (
      <ul className="dlog__lines">
        <li className="dlog__line is-new">{D10}</li>
      </ul>
    );
  }
  const marked = scene === 'mark' && changed;
  return (
    <ul className="dlog__lines">
      {step >= 1 && (
        <li className={`dlog__line${marked ? ' is-old' : ''}`}>
          <strong>D-8</strong> {D8}
          {marked && <span className="dlog__mark"> (대체됨: D-10)</span>}
          {scene === 'mark' && <span className={`dlog__link${step >= 4 ? ' is-drawn' : ''}`} aria-hidden="true" />}
        </li>
      )}
      {changed && (
        <li className="dlog__line is-new">
          <strong>D-10</strong> {D10}. {WHY}
        </li>
      )}
    </ul>
  );
}

export function DecisionLogPlayground({ caption }: { caption?: string }) {
  const [key, setKey] = useState<Key>('mark');
  const scene = SCENES.find((s) => s.key === key)!;
  const { ref, step, play, done } = usePlay<HTMLElement>(scene.steps, 900);
  const event =
    step === 0 ? '기록 전' : step === 1 ? 'D-8을 적는다' : step === 2 ? '결정이 바뀐다' : '바뀐 결정을 문서에 반영한다';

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
              play();
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="dlog">
        <p className="dlog__head mono">
          <span>설계 문서 · 결정</span>
          <span>{event}</span>
        </p>
        <div className="play__stack">
          {/* 가장 긴 장면으로 자리를 미리 잡아, 재생 중에 아래 본문이 밀리지 않게 한다 */}
          <div className="play__sizer" aria-hidden="true">
            <Lines scene="mark" step={5} />
          </div>
          <div>
            <Lines scene={key} step={step} />
          </div>
        </div>
      </div>

      <dl className="dlog__answers" aria-live="polite">
        <div>
          <dt className="mono">지금 기준은?</dt>
          <dd>{done ? scene.now : '…'}</dd>
        </div>
        <div>
          <dt className="mono">왜 바뀌었나?</dt>
          <dd>{done ? scene.why : '…'}</dd>
        </div>
      </dl>
      <p className={`scene__point mono${done ? ' is-done' : ''}`}>{scene.point}</p>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
