// @MX:NOTE: Pub/Sub 과 Streams 컨슈머 그룹이 메시지를 다루는 차이를 위아래로 비교한 구조도 (why-no-outbox-inbox-for-notifications)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { BoxDiagram, type BoxEdge, type BoxGroup, type BoxNode } from './BoxDiagram';

// 상자·라벨은 원문 Medium 의 구조도와 같다. 원문은 좌우로 놓았지만 본문 폭에 맞춰 위아래로 놓았다.
const NODES: BoxNode[] = [
  { id: 'publisher', x: 30, y: 84, w: 110, h: 48, lines: ['퍼블리셔'] },
  { id: 'channel', x: 260, y: 84, w: 84, h: 48, shape: 'pill', lines: ['채널'] },
  { id: 'subscriber', x: 480, y: 34, w: 210, h: 64, lines: ['구독자', '처리 실패 · 연결 끊김'] },
  { id: 'lost', x: 480, y: 128, w: 210, h: 48, lines: ['메시지 사라짐'] },
  { id: 'producer', x: 30, y: 304, w: 110, h: 48, lines: ['프로듀서'] },
  { id: 'stream', x: 252, y: 292, w: 100, h: 72, shape: 'db', lines: ['스트림'] },
  { id: 'pel', x: 480, y: 246, w: 210, h: 64, lines: ['대기 목록(PEL)', 'XACK 전까지 남는다'] },
  { id: 'consumer', x: 480, y: 362, w: 210, h: 48, lines: ['컨슈머'] },
];

const GROUPS: BoxGroup[] = [
  { label: 'Pub/Sub', x: 10, y: 10, w: 700, h: 186 },
  { label: 'Streams + 컨슈머 그룹', x: 10, y: 222, w: 700, h: 208 },
];

const EDGES: BoxEdge[] = [
  { from: 'publisher', to: 'channel', d: 'M140 108 L260 108', label: 'PUBLISH', lx: 198, ly: 98 },
  { from: 'channel', to: 'subscriber', d: 'M344 100 C390 72 430 66 480 66', label: '전달', lx: 410, ly: 64 },
  { from: 'channel', to: 'lost', d: 'M344 116 C390 144 430 152 480 152', label: '보관하지 않음', lx: 406, ly: 168, dashed: true },
  { from: 'producer', to: 'stream', d: 'M140 328 L252 328', label: 'XADD', lx: 194, ly: 318 },
  { from: 'stream', to: 'pel', d: 'M352 316 C390 288 430 278 480 278' },
  { from: 'stream', to: 'consumer', d: 'M352 342 C390 376 430 386 480 386', label: 'XREADGROUP', lx: 404, ly: 398 },
  { from: 'consumer', to: 'pel', d: 'M585 362 L585 310', label: 'XACK', lx: 618, ly: 341 },
];

export function PubSubStreamsDiagram({ caption }: { caption?: string }) {
  return (
    <BoxDiagram
      label="Pub/Sub은 메시지를 보관하지 않고, Streams 컨슈머 그룹은 XACK 전까지 대기 목록에 남기는 차이를 그린 구조도"
      width={720}
      height={440}
      minWidth={560}
      nodes={NODES}
      edges={EDGES}
      groups={GROUPS}
      caption={caption}
    />
  );
}
