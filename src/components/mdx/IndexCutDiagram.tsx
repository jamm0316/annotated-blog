'use client';

// @MX:NOTE: 기억 인덱스 한 줄을 한 칸으로 그려, 글자 수 상한에서 잘려 하위 세션에 들어간 줄과 잘린 줄을 면적으로 보여 준다 (agent-memory-injection-timing)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { useDrawOnce } from './useDrawOnce';

type Props = {
  /** 인덱스 전체 줄 수. 본문 143 */
  total: number;
  /** 하위 세션에 들어간 줄 수(중앙값). 본문 26 */
  kept: number;
  /** 한 줄에 놓는 칸 수 */
  cols: number;
  caption?: string;
};

export function IndexCutDiagram({ total, kept, cols, caption }: Props) {
  const { ref, drawn } = useDrawOnce<HTMLElement>();
  const pct = Math.round((kept / total) * 100);
  const cells = Array.from({ length: total }, (_, i) => i + 1);
  const keptCells = cells.slice(0, kept);
  const cutCells = cells.slice(kept);

  return (
    <figure ref={ref} className="figure card playground">
      <p className="cut__big mono">
        <strong>{kept}</strong> / {total}줄 ({pct}%)
      </p>
      <p className="cut__sub mono">하위 세션별 중앙값. 세션마다 24~35줄</p>
      <div
        className={`cut${drawn ? ' is-drawn' : ''}`}
        role="img"
        aria-label={`기억 인덱스 ${total}줄 중 앞의 ${kept}줄만 하위 세션에 들어가고, 나머지 ${total - kept}줄은 3,000자 상한에서 잘렸다. 배포 브랜치 컨벤션 줄은 잘린 쪽에 있었다`}
        style={{ ['--cols' as string]: cols }}
      >
        <div className="cut__grid">
          {keptCells.map((n) => (
            <span key={n} className="cut__cell is-kept" title={`${n}번째 줄 · 들어감`} />
          ))}
        </div>
        <p className="cut__line mono">3,000자 상한에서 잘림</p>
        <div className="cut__rest">
          <div className="cut__grid">
            {cutCells.map((n) => (
              <span key={n} className="cut__cell" title={`${n}번째 줄 · 잘림`} />
            ))}
          </div>
          <p className="cut__note mono">
            배포 브랜치 컨벤션 줄은 이쪽에 있었다. 인덱스를 받은 하위 세션 60개 모두에 없었다.
          </p>
        </div>
      </div>
      <p className="cut__legend mono">
        <span className="cut__cell is-kept" /> 하위 세션에 들어감 <span className="cut__cell" /> 잘림
      </p>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
