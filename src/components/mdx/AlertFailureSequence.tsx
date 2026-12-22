// @MX:NOTE: 알림 한 건이 상태 저장부터 XACK 까지 가는 시퀀스와 끊길 수 있는 다섯 지점 (a)~(e) (why-no-outbox-inbox-for-notifications)
// @MX:SPEC: .claude/docs/domains/playgrounds.md

import { SequenceDiagram, type SeqRow } from './SequenceDiagram';

// 줄과 문구, (e) 가 (d) 보다 먼저 오는 순서까지 원문 Medium 의 시퀀스 다이어그램과 같다. 본문을 바꾸면 여기도 같이 바꾼다.
const PARTICIPANTS = [
  '이벤트를 만드는 서버 (Producer)',
  'MongoDB (Producer)',
  'Redis Streams (Broker)',
  '알림 컨슈머 (Consumer)',
  '외부 채널 (Slack 등)',
];

const ROWS: SeqRow[] = [
  { kind: 'msg', from: 0, to: 1, label: '상태 저장' },
  { kind: 'note', from: 0, to: 1, label: '(a) 넣기 전 producer 중단', sub: '→ 유실' },
  { kind: 'msg', from: 0, to: 2, label: 'XADD' },
  { kind: 'note', from: 2, to: 2, label: '(b) Redis 중단', sub: '→ 영속화 설정만큼 유실' },
  { kind: 'msg', from: 3, to: 2, label: 'XREADGROUP' },
  { kind: 'msg', from: 2, to: 3, label: '메시지 (대기 목록에 기록)', reply: true },
  { kind: 'note', from: 2, to: 3, label: '(c) 보내기 전 컨슈머 중단', sub: '→ 다시 가져가지 않으면 유실' },
  { kind: 'msg', from: 3, to: 4, label: '알림 발송' },
  { kind: 'msg', from: 4, to: 3, label: '응답 timeout ✕', reply: true },
  { kind: 'note', from: 3, to: 4, label: '(e) 받았는데 timeout', sub: '→ 재시도하면 중복' },
  { kind: 'note', from: 2, to: 3, label: '(d) 보낸 뒤 ACK 전 컨슈머 중단', sub: '→ 다시 가져가면 중복' },
  { kind: 'msg', from: 3, to: 2, label: 'XACK' },
];

const MARKS = ROWS.map((r) => (r.kind === 'note' ? 'hit' : 'past') as 'hit' | 'past');

export function AlertFailureSequence({ caption }: { caption?: string }) {
  return (
    <figure className="figure card">
      <SequenceDiagram
        participants={PARTICIPANTS}
        rows={ROWS}
        marks={MARKS}
        label="알림 한 건이 상태 저장, XADD, XREADGROUP, 외부 채널 발송, XACK 순서로 나가는 동안 유실이나 중복이 생기는 다섯 지점"
      />
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
