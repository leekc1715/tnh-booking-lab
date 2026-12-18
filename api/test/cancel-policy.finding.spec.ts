import { decideCancel } from '../src/reservations/cancel-policy';

/**
 * 결함 후보. 문서대로 기대값을 적었더니 지금 코드에서 실패한다.
 * 근거: messages.ts 안내 「예약은 진료 24시간 전까지만 취소할 수 있습니다.」 — 「전까지」는 그 시각을 포함한다.
 *       ReservationRow.tsx 는 hoursLeft >= 24 로 버튼을 보이는데 서버(decideCancel)는 left > 24 라서 정확히 24시간일 때 어긋난다.
 */
const NOW = new Date('2026-12-18T09:00:00+09:00');

describe('결함 후보: 24시간 경계', () => {
  it('정확히 24시간 남은 BOOKED 예약은 취소할 수 있다 (messages.ts 「24시간 전까지」)', () => {
    expect(decideCancel({ slot: '2026-12-19T09:00', status: 'BOOKED' }, NOW)).toEqual({ allowed: true });
  });
});
