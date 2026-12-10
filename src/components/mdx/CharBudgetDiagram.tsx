'use client';

// @MX:NOTE: 같은 글자 수 상한에 긴 줄 형식과 짧은 줄 형식이 몇 줄쯤 들어가는지 상자 두 개로 비교한다 (agent-memory-injection-timing)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { useDrawOnce } from './useDrawOnce';

type Props = {
  /** 범위 기억에 배정한 글자 수. 본문 2400 */
  budget: number;
  /** 긴 줄 형식의 한 줄 글자 수(약). 본문 150 */
  longLen: number;
  /** 짧은 줄 형식의 요지 글자 수. 본문 60 */
  shortLen: number;
  /** 긴 줄 형식의 포함률(%). 본문 66 */
  before: number;
  /** 짧은 줄 형식의 포함률(%). 본문 100 */
  after: number;
  caption?: string;
};

const LONG_EX =
  '예시: 배포 브랜치에는 PR 없이 직접 push한다. release 브랜치는 main과 따로 관리하므로 병합 PR을 만들지 않고 체리픽한 뒤 바로 push한다.';
const SHORT_EX = '예시: 배포 브랜치 push: PR 없이 직접 push한다';
// 넘친 줄은 몇 개만 흐리게 그린다(정확한 수가 아니다)
const OVERFLOW = 3;

export function CharBudgetDiagram({ budget, longLen, shortLen, before, after, caption }: Props) {
  const { ref, drawn } = useDrawOnce<HTMLElement>();
  // 상자 한 칸(줄)의 폭 = 긴 줄 하나. 긴 줄은 상자에 budget/longLen 줄쯤 들어간다
  const rows = Math.round(budget / longLen);
  const perRow = Math.max(1, Math.floor(longLen / shortLen));
  const w = `${(shortLen / longLen) * 100}%`;
  const budgetText = budget.toLocaleString('ko-KR');

  return (
    <figure ref={ref} className={`figure card playground${drawn ? ' is-drawn' : ''}`}>
      <div className="budget">
        <div className="budget__col">
          <p className="budget__head mono">범위 기억에 배정한 {budgetText}자</p>
          <p className="budget__fmt mono">줄마다 지킬 사실 한 문장 (한 줄 약 {longLen}자)</p>
          <div
            className="budget__box"
            role="img"
            aria-label={`한 줄 약 ${longLen}자 형식은 ${budgetText}자 상자에 ${rows}줄쯤 들어가고 나머지는 넘친다. 범위 feedback 포함률 ${before}%`}
            style={{ ['--rows' as string]: rows }}
          >
            {Array.from({ length: rows }, (_, i) => (
              <span key={i} className="budget__bar" style={{ width: '100%' }} title={LONG_EX} />
            ))}
          </div>
          <div className="budget__over">
            {Array.from({ length: OVERFLOW }, (_, i) => (
              <span key={i} className="budget__bar is-over" style={{ width: '100%' }} title={LONG_EX} />
            ))}
            <span className="mono">들어가지 못함</span>
          </div>
          <p className="budget__rate mono">
            범위 feedback <strong>{before}%</strong>
          </p>
        </div>
        <div className="budget__col">
          <p className="budget__head mono">범위 기억에 배정한 {budgetText}자</p>
          <p className="budget__fmt mono">제목: 요지 {shortLen}자</p>
          <div
            className="budget__box"
            role="img"
            aria-label={`제목과 요지 ${shortLen}자 형식은 같은 상자에 더 많은 줄이 들어가 넘치지 않는다. 범위 feedback 포함률 ${after}%`}
            style={{ ['--rows' as string]: rows }}
          >
            {Array.from({ length: rows }, (_, i) => (
              <span key={i} className="budget__row">
                {Array.from({ length: perRow }, (_, j) => (
                  <span key={j} className="budget__bar" style={{ width: w }} title={SHORT_EX} />
                ))}
              </span>
            ))}
          </div>
          <div className="budget__over" />
          <p className="budget__rate mono">
            범위 feedback <strong>{after}%</strong>
          </p>
        </div>
      </div>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
