// @MX:NOTE: Design Docs 가 구현의 입력이 되고 끝나면 도메인 spec 이 갱신되는 흐름도 (recording-decisions-with-ai-agents)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { BoxDiagram, type BoxEdge, type BoxGroup, type BoxNode } from './BoxDiagram';

// 단계 이름은 본문의 번호 목록과 같다. 본문에 없는 재시도·실패 분기·에이전트 이름은 그리지 않는다.
const NODES: BoxNode[] = [
  { id: 'docs', x: 26, y: 50, w: 168, h: 96, lines: ['Design Docs', '확정한 결정 D-n', '미결 U-n'] },
  { id: 'req', x: 264, y: 72, w: 134, h: 52, lines: ['요구사항 정리'] },
  { id: 'plan', x: 434, y: 72, w: 110, h: 52, lines: ['계획'] },
  { id: 'impl', x: 580, y: 72, w: 110, h: 52, lines: ['구현'] },
  { id: 'test', x: 580, y: 186, w: 110, h: 52, lines: ['테스트'] },
  { id: 'review', x: 434, y: 186, w: 110, h: 52, lines: ['리뷰'] },
  { id: 'spec', x: 256, y: 176, w: 142, h: 72, shape: 'db', lines: ['도메인 spec 갱신'] },
];

const GROUPS: BoxGroup[] = [
  { label: '내가 읽고 판단한다', x: 10, y: 10, w: 200, h: 152 },
  { label: '에이전트가 실행한다', x: 240, y: 10, w: 470, h: 256 },
];

const EDGES: BoxEdge[] = [
  { from: 'docs', to: 'req', d: 'M194 98 L264 98' },
  { from: 'req', to: 'plan', d: 'M398 98 L434 98' },
  { from: 'plan', to: 'impl', d: 'M544 98 L580 98' },
  { from: 'impl', to: 'test', d: 'M635 124 L635 186' },
  { from: 'test', to: 'review', d: 'M580 212 L544 212' },
  { from: 'review', to: 'spec', d: 'M434 212 L398 212' },
];

export function SddFlowDiagram({ caption }: { caption?: string }) {
  return (
    <BoxDiagram
      label="Design Docs를 읽고 판단한 뒤 에이전트가 요구사항 정리, 계획, 구현, 테스트, 리뷰를 거쳐 도메인 spec을 갱신하는 흐름도"
      width={720}
      height={276}
      minWidth={560}
      nodes={NODES}
      edges={EDGES}
      groups={GROUPS}
      caption={caption}
    />
  );
}
