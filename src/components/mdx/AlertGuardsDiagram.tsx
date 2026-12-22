// @MX:NOTE: 아웃박스·영속화·재처리·인박스를 모두 두었다고 가정한 알림 구조도 (why-no-outbox-inbox-for-notifications)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { BoxDiagram, type BoxEdge, type BoxGroup, type BoxNode } from './BoxDiagram';

// 상자·라벨은 원문 Medium 의 구조도와 같다. 본문 폭에 맞춰 Consumer 묶음을 두 줄로 꺾었다.
const NODES: BoxNode[] = [
  { id: 'server', x: 30, y: 64, w: 180, h: 52, lines: ['이벤트를 만드는 서버'] },
  { id: 'mongo', x: 270, y: 36, w: 210, h: 104, shape: 'db', lines: ['MongoDB', '상태 + 아웃박스를', '한 트랜잭션으로 기록'] },
  { id: 'relay', x: 560, y: 64, w: 130, h: 52, lines: ['릴레이'] },
  { id: 'redis', x: 285, y: 214, w: 180, h: 84, shape: 'db', lines: ['Redis Streams', 'AOF + 영구 볼륨'] },
  { id: 'claim', x: 30, y: 414, w: 190, h: 60, lines: ['XAUTOCLAIM', '오래된 대기 메시지 재처리'] },
  { id: 'consumer', x: 290, y: 418, w: 170, h: 52, lines: ['알림 컨슈머'] },
  { id: 'inbox', x: 245, y: 510, w: 260, h: 170, shape: 'diamond', lines: ['인박스', '이벤트 ID + 채널', '원자적 확인·기록'] },
  { id: 'send', x: 556, y: 552, w: 144, h: 86, lines: ['외부 채널 발송', '멱등 키 지원 시', 'timeout 중복까지'] },
  { id: 'ack', x: 568, y: 700, w: 120, h: 46, lines: ['XACK'] },
];

const GROUPS: BoxGroup[] = [
  { label: 'Producer', x: 10, y: 10, w: 700, h: 146 },
  { label: 'Broker', x: 235, y: 184, w: 280, h: 134 },
  { label: 'Consumer', x: 10, y: 376, w: 700, h: 390 },
];

const EDGES: BoxEdge[] = [
  { from: 'server', to: 'mongo', d: 'M210 90 L270 90' },
  { from: 'mongo', to: 'relay', d: 'M480 90 L560 90' },
  { from: 'relay', to: 'redis', d: 'M625 116 C625 210 560 256 465 256', label: 'XADD', lx: 596, ly: 212 },
  { from: 'redis', to: 'consumer', d: 'M375 298 L375 418', label: 'XREADGROUP', lx: 375, ly: 352 },
  { from: 'claim', to: 'consumer', d: 'M220 444 L290 444', dashed: true },
  { from: 'consumer', to: 'inbox', d: 'M375 470 L375 510' },
  { from: 'inbox', to: 'send', d: 'M505 595 L556 595', label: '처음', lx: 528, ly: 584 },
  { from: 'inbox', to: 'ack', d: 'M375 680 C375 715 440 723 568 723', label: '이미 있음', lx: 460, ly: 746 },
  { from: 'send', to: 'ack', d: 'M628 638 L628 700' },
];

export function AlertGuardsDiagram({ caption }: { caption?: string }) {
  return (
    <BoxDiagram
      label="아웃박스, AOF와 영구 볼륨, XAUTOCLAIM 재처리, 인박스를 모두 둔 알림 구조도"
      width={720}
      height={776}
      minWidth={560}
      nodes={NODES}
      edges={EDGES}
      groups={GROUPS}
      caption={caption}
    />
  );
}
