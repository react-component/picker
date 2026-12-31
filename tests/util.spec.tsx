// Note: zombieJ refactoring

import dayjs from 'dayjs';
import dayGenerate from '../src/generate/dayjs';
import { isInRange, isSameWeek } from '../src/utils/dateUtil';

global.error = console.error;

describe('Picker.Util', () => {
  describe('isSameWeek', () => {
    it('distinguishes two different weeks numbered 1 in the same calendar year', () => {
      const january = dayjs('2023-01-01');
      const december = dayjs('2023-12-31');

      expect(isSameWeek(dayGenerate, 'en_US', january, december)).toBe(false);
    });

    it('matches different times in the same week across New Year', () => {
      const sunday = dayjs('2023-12-31 23:59');
      const monday = dayjs('2024-01-01 09:00');

      expect(isSameWeek(dayGenerate, 'en_US', sunday, monday)).toBe(true);
    });
  });

  describe('isInRange', () => {
    it('not break with null', () => {
      expect(isInRange(dayGenerate, null, null, dayjs())).toBeFalsy();
    });
  });
});
