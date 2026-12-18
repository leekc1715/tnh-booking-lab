import { decideCancel } from '../src/reservations/cancel-policy';

/**
 * ISSUE-101 수용 기준(AC-1 ~ AC-5). 기대값의 출처는 이슈 문장(취소 가능 시간 3시간)이다.
 * 구현 전에 쓴 테스트라서 일부는 실패하는 것이 정상이다.
 * slot은 병원 현지 시각(KST) 문자열이다.
 */
const NOW = new Date('2026-12-18T09:00:00+09:00');

describe('ISSUE-101 취소 정책 (기준 시각 2026-12-18 09:00 KST)', () => {
  describe('[AC-1] 3시간 이상 남은 BOOKED 예약은 취소된다', () => {
    it('[AC-1] 정확히 3시간 남았으면 취소할 수 있다', () => {
      expect(decideCancel({ slot: '2026-12-18T12:00', status: 'BOOKED' }, NOW)).toEqual({ allowed: true });
    });

    it('[AC-1] 5시간 남았으면 취소할 수 있다', () => {
      expect(decideCancel({ slot: '2026-12-18T14:00', status: 'BOOKED' }, NOW)).toEqual({ allowed: true });
    });
  });

  describe('[AC-2] 3시간 미만이면 TOO_LATE', () => {
    it('[AC-2] 2시간 59분 남았으면 TOO_LATE', () => {
      expect(decideCancel({ slot: '2026-12-18T11:59', status: 'BOOKED' }, NOW)).toEqual({
        allowed: false,
        reason: 'TOO_LATE',
      });
    });

    it('[AC-2] 1시간 남았으면 TOO_LATE', () => {
      expect(decideCancel({ slot: '2026-12-18T10:00', status: 'BOOKED' }, NOW)).toEqual({
        allowed: false,
        reason: 'TOO_LATE',
      });
    });
  });

  describe('[AC-3] 이미 지난 예약은 PAST_APPOINTMENT', () => {
    it('[AC-3] 기준 시각 1시간 전 슬롯은 PAST_APPOINTMENT', () => {
      expect(decideCancel({ slot: '2026-12-18T08:00', status: 'BOOKED' }, NOW)).toEqual({
        allowed: false,
        reason: 'PAST_APPOINTMENT',
      });
    });
  });

  describe('[AC-4] CANCELLED 예약은 ALREADY_CANCELLED', () => {
    it('[AC-4] 먼 미래의 CANCELLED 예약은 ALREADY_CANCELLED', () => {
      expect(decideCancel({ slot: '2026-12-19T15:00', status: 'CANCELLED' }, NOW)).toEqual({
        allowed: false,
        reason: 'ALREADY_CANCELLED',
      });
    });
  });

  describe('[AC-5] COMPLETED · NO_SHOW 예약은 NOT_CANCELLABLE_STATUS', () => {
    it('[AC-5] 미래 슬롯의 COMPLETED 예약은 NOT_CANCELLABLE_STATUS', () => {
      expect(decideCancel({ slot: '2026-12-19T15:00', status: 'COMPLETED' }, NOW)).toEqual({
        allowed: false,
        reason: 'NOT_CANCELLABLE_STATUS',
      });
    });

    it('[AC-5] 미래 슬롯의 NO_SHOW 예약은 NOT_CANCELLABLE_STATUS', () => {
      expect(decideCancel({ slot: '2026-12-19T15:00', status: 'NO_SHOW' }, NOW)).toEqual({
        allowed: false,
        reason: 'NOT_CANCELLABLE_STATUS',
      });
    });
  });
});
