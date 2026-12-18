import { decideCancel } from '../src/reservations/cancel-policy';

/**
 * 변이 테스트에서 살아남은 변이를 잡는 보강 테스트.
 * 기대값은 지금 코드가 아니라 문서에서 가져왔다.
 *  - web/src/copy/messages.ts 의 errors.PAST_APPOINTMENT · errors.TOO_LATE 와 안내 문구(24시간)
 *  - docs/issues/ISSUE-101.md [AC-2] [AC-3]
 * slot은 병원 현지 시각(KST) 문자열이고, 이 파일은 KST 환경에서 도는 변이 측정용이다.
 */
const NOW = new Date('2026-12-18T09:00:00+09:00');

describe('decideCancel 보강 (변이 역추적)', () => {
  it('지난 예약은 PAST_APPOINTMENT (messages.ts 「이미 지난 예약입니다.」, ISSUE-101 AC-3)', () => {
    expect(decideCancel({ slot: '2026-12-18T08:00', status: 'BOOKED' }, NOW)).toEqual({
      allowed: false,
      reason: 'PAST_APPOINTMENT',
    });
  });

  it('24시간 안에 시작하는 예약은 TOO_LATE 사유를 돌려준다 (messages.ts 안내 24시간, ISSUE-101 AC-2)', () => {
    expect(decideCancel({ slot: '2026-12-18T21:00', status: 'BOOKED' }, NOW)).toEqual({
      allowed: false,
      reason: 'TOO_LATE',
    });
  });
});
