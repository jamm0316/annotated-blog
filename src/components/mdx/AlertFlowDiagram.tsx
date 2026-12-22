// @MX:NOTE: 전처리 이벤트가 Redis Streams 를 거쳐 알림 컨슈머와 외부 채널로 가는 구조도(원문 그림의 상자·라벨 그대로) (why-no-outbox-inbox-for-notifications)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { BoxDiagram, type BoxEdge, type BoxGroup, type BoxNode } from './BoxDiagram';

// 상자·화살표·라벨은 원문 Medium 의 구조도와 같다. 본문 폭에 맞춰 외부 저장소와 채널을 아랫줄로 내렸다.
const NODES: BoxNode[] = [
  { id: 'producer', x: 30, y: 56, w: 200, h: 64, lines: ['인덱싱 등 전처리', '(producer)'] },
  { id: 'consumer', x: 490, y: 56, w: 200, h: 64, lines: ['알림 컨슈머', '(consumer)'] },
  { id: 'redis', x: 260, y: 240, w: 170, h: 84, shape: 'db', lines: ['Redis Streams', '(broker)'] },
  { id: 'agent', x: 30, y: 400, w: 200, h: 64, lines: ['AI 에이전트 서버', '(producer)'] },
  { id: 'mongo', x: 580, y: 240, w: 130, h: 84, shape: 'db', lines: ['MongoDB', '트리거 설정'] },
  { id: 'channel', x: 410, y: 406, w: 220, h: 52, lines: ['Slack · Teams · 메일'] },
];

const GROUPS: BoxGroup[] = [{ label: '메인 서버', x: 10, y: 10, w: 700, h: 136 }];

const EDGES: BoxEdge[] = [
  { from: 'producer', to: 'redis', d: 'M130 120 C130 200 220 206 300 238', label: "이벤트 '인덱싱이 실패했다'", lx: 150, ly: 184 },
  { from: 'agent', to: 'redis', d: 'M230 432 C310 432 340 390 340 324', label: "이벤트 '에이전트 호출이 끝났다'", lx: 200, ly: 370 },
  { from: 'redis', to: 'consumer', d: 'M390 244 C410 180 440 110 490 90', label: '메시지 전달', lx: 420, ly: 180 },
  { from: 'consumer', to: 'mongo', d: 'M640 120 L640 240', label: '보낼지 조회', lx: 645, ly: 190 },
  { from: 'consumer', to: 'channel', d: 'M530 120 L530 406', label: '트리거가 걸린 경우만', lx: 520, ly: 360 },
];

export function AlertFlowDiagram({ caption }: { caption?: string }) {
  return (
    <BoxDiagram
      label="전처리 이벤트가 Redis Streams를 거쳐 알림 컨슈머와 외부 채널로 가는 구조도"
      width={720}
      height={474}
      minWidth={560}
      nodes={NODES}
      edges={EDGES}
      groups={GROUPS}
      caption={caption}
    />
  );
}
