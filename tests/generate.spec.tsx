import MockDate from 'mockdate';
import { getDefaultOptions, setDefaultOptions } from 'date-fns';
import { fr } from 'date-fns/locale';
import dayjs from 'dayjs';
import dateFnsGenerateConfig from '../src/generate/dateFns';
import dayjsGenerateConfig from '../src/generate/dayjs';
import luxonGenerateConfig from '../src/generate/luxon';
import momentGenerateConfig from '../src/generate/moment';
import { getMoment } from './util/commonUtil';

import 'dayjs/locale/zh-cn';
import 'dayjs/locale/ko';
import 'dayjs/locale/fr';
import type { GenerateConfig } from '../src/generate';

describe('Picker.Generate', () => {
  beforeAll(() => {
    MockDate.set(getMoment('1990-09-03 01:02:03.005').toDate());
  });

  afterAll(() => {
    MockDate.reset();
  });

  const list: { name: string; generateConfig: GenerateConfig<any> }[] = [
    { name: 'moment', generateConfig: momentGenerateConfig },
    { name: 'dayjs', generateConfig: dayjsGenerateConfig },
    { name: 'date-fns', generateConfig: dateFnsGenerateConfig },
    { name: 'luxon', generateConfig: luxonGenerateConfig },
  ];

  list.forEach(({ name, generateConfig }) => {
    describe(name, () => {
      it('get', () => {
        const now = generateConfig.getNow();
        const fixedDate = generateConfig.getFixedDate('1990-09-03');
        const endDate = generateConfig.getEndDate(fixedDate);
        expect(generateConfig.getWeekDay(now)).toEqual(1);
        expect(generateConfig.getSecond(now)).toEqual(3);
        expect(generateConfig.getMillisecond(now)).toEqual(5);
        expect(generateConfig.getMinute(now)).toEqual(2);
        expect(generateConfig.getHour(now)).toEqual(1);
        expect(generateConfig.getDate(now)).toEqual(3);
        expect(generateConfig.getDate(fixedDate)).toEqual(3);
        expect(generateConfig.getDate(endDate)).toEqual(30);
        expect(generateConfig.getMonth(now)).toEqual(8);
        expect(generateConfig.getMonth(fixedDate)).toEqual(8);
        expect(generateConfig.getMonth(endDate)).toEqual(8);
        expect(generateConfig.getYear(now)).toEqual(1990);
        expect(generateConfig.getYear(fixedDate)).toEqual(1990);
        expect(generateConfig.getYear(endDate)).toEqual(1990);
      });

      it('set', () => {
        let date = generateConfig.getNow();
        date = generateConfig.setYear(date, 2020);
        date = generateConfig.setMonth(date, 9);
        date = generateConfig.setDate(date, 23);
        date = generateConfig.setHour(date, 2);
        date = generateConfig.setMinute(date, 3);
        date = generateConfig.setSecond(date, 5);
        date = generateConfig.setMillisecond(date, 7);

        expect(generateConfig.locale.format('en_US', date, 'YYYY-MM-DD HH:mm:ss.SSS')).toEqual(
          '2020-10-23 02:03:05.007',
        );
      });

      it('add', () => {
        let date = generateConfig.getNow();
        date = generateConfig.addYear(date, 2);
        date = generateConfig.addMonth(date, 2);
        date = generateConfig.addDate(date, 2);
        expect(generateConfig.locale.format('en_US', date, 'YYYY-MM-DD')).toEqual('1992-11-05');
      });

      it('isAfter', () => {
        const now = generateConfig.getNow();
        const prev = generateConfig.addDate(now, -1);
        const next = generateConfig.addDate(now, 1);
        expect(generateConfig.isAfter(now, prev)).toBeTruthy();
        expect(generateConfig.isAfter(next, now)).toBeTruthy();
      });

      it('isValidate', () => {
        expect(generateConfig.isValidate(generateConfig.getNow())).toBeTruthy();
      });

      describe('locale', () => {
        describe('parse', () => {
          it('basic', () => {
            ['2000-01-02', '02/01/2000'].forEach((str) => {
              const date = generateConfig.locale.parse('en_US', str, ['YYYY-MM-DD', 'DD/MM/YYYY']);

              expect(generateConfig.locale.format('en_US', date!, 'YYYY-MM-DD')).toEqual(
                '2000-01-02',
              );
            });
            ['2000-01-02', '02/01/2000'].forEach((str) => {
              const date = generateConfig.locale.parse('ko_KR', str, ['YYYY-MM-DD', 'DD/MM/YYYY']);

              expect(generateConfig.locale.format('ko_KR', date!, 'YYYY-MM-DD')).toEqual(
                '2000-01-02',
              );
            });
          });

          it('week', () => {
            if (!['date-fns', 'luxon'].includes(name)) {
              expect(
                generateConfig.locale.format(
                  'en_US',
                  generateConfig.locale.parse('en_US', '2019-1st', ['gggg-wo'])!,
                  'gggg-wo',
                ),
              ).toEqual('2019-1st');
              expect(
                generateConfig.locale.format(
                  'zh_CN',
                  generateConfig.locale.parse('zh_CN', '2019-45周', ['gggg-wo'])!,
                  'gggg-wo',
                ),
              ).toEqual('2019-45周');
            } else {
              expect(
                generateConfig.locale.format(
                  'en_US',
                  generateConfig.locale.parse('en_US', '2019-1st', ['GGGG-wo'])!,
                  'GGGG-wo',
                ),
              ).toEqual(null);
            }
          });
        });

        describe('format', () => {
          it('escape strings', () => {
            if (name !== 'date-fns') {
              expect(
                generateConfig.locale.format('en_US', generateConfig.getNow(), 'YYYY-[Q]Q'),
              ).toEqual('1990-Q3');
            }
          });
        });
      });

      it('getWeekFirstDay', () => {
        const expectedUsFirstDay = name === 'luxon' ? 1 : 0;

        expect(generateConfig.locale.getWeekFirstDay('en_US')).toEqual(expectedUsFirstDay);
        expect(generateConfig.locale.getWeekFirstDay('zh_CN')).toEqual(1);

        // Should keep same weekday
        ['en_US', 'zh_CN'].forEach(() => {
          expect(
            generateConfig.getWeekDay(
              generateConfig.locale.parse('en_US', '2000-01-01', ['YYYY-MM-DD'])!,
            ),
          ).toEqual(6);
        });
      });

      it('getWeekFirstDate', () => {
        const formatStr = name === 'date-fns' ? 'yyyy-MM-dd' : 'YYYY-MM-DD';
        const usDate = generateConfig.locale.getWeekFirstDate(
          'en_US',
          generateConfig.locale.parse('en_US', '2020-12-30', [formatStr]),
        );
        const cnDate = generateConfig.locale.getWeekFirstDate(
          'zh_CN',
          generateConfig.locale.parse('zh_CN', '2020-12-30', [formatStr]),
        );

        const expectedUsFirstDate = name === 'luxon' ? '28' : '27';

        expect(generateConfig.locale.format('en_US', usDate, formatStr)).toEqual(
          `2020-12-${expectedUsFirstDate}`,
        );
        expect(generateConfig.locale.format('zh_CN', cnDate, formatStr)).toEqual('2020-12-28');
      });

      it('Parse format Wo', () => {
        if (!['date-fns', 'luxon'].includes(name)) {
          expect(
            generateConfig.locale.parse('en_US', '2012-51st', ['YYYY-Wo']).format('Wo'),
          ).toEqual('51st');
          expect(
            generateConfig.locale.parse('zh_CN', '2012-1周', ['YYYY-Wo']).format('Wo'),
          ).toEqual('1周');
        }
      });

      it('Parse format faild', () => {
        expect(generateConfig.locale.parse('en_US', 'invalid string', ['invalid string'])).toEqual(
          null,
        );
        expect(
          generateConfig.locale.parse('en_US', 'invalid string', ['invalid string-Wo']),
        ).toEqual(null);
      });

      it('getShortWeekDays', () => {
        expect(generateConfig.locale.getShortWeekDays!('ko_KR')).toEqual([
          '일',
          '월',
          '화',
          '수',
          '목',
          '금',
          '토',
        ]);
        expect(generateConfig.locale.getShortWeekDays!('zh_CN')).toEqual([
          '日',
          '一',
          '二',
          '三',
          '四',
          '五',
          '六',
        ]);
        expect(generateConfig.locale.getShortWeekDays!('en_US')).toEqual([
          'Su',
          'Mo',
          'Tu',
          'We',
          'Th',
          'Fr',
          'Sa',
        ]);
      });

      it('getShortMonths', () => {
        expect(generateConfig.locale.getShortMonths!('zh_CN')).toEqual([
          '1月',
          '2月',
          '3月',
          '4月',
          '5月',
          '6月',
          '7月',
          '8月',
          '9月',
          '10月',
          '11月',
          '12月',
        ]);
        expect(generateConfig.locale.getShortMonths!('en_US')).toEqual([
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ]);
      });

      it('getWeek', () => {
        const formatStr = name === 'date-fns' ? 'yyyy-MM-dd' : 'YYYY-MM-DD';
        expect(
          generateConfig.locale.getWeek(
            'zh_CN',
            generateConfig.locale.parse('zh_CN', '2019-12-08', [formatStr]),
          ),
        ).toEqual(49);

        const expectedUsWeek = name === 'luxon' ? 49 : 50;
        expect(
          generateConfig.locale.getWeek(
            'en_US',
            generateConfig.locale.parse('en_US', '2019-12-08', [formatStr]),
          ),
        ).toEqual(expectedUsWeek);
      });
    });
  });
});

describe('Generate:moment', () => {
  it('getWeekDay', () => {
    const now = momentGenerateConfig.getNow();
    now.locale('zh-cn');
    expect(now.locale()).toEqual('zh-cn');

    momentGenerateConfig.getWeekDay(now);
    expect(now.locale()).toEqual('zh-cn');
  });
});

describe('Generate:dayjs', () => {
  describe('locale-aware parsing', () => {
    let originalLocale: string;

    beforeEach(() => {
      originalLocale = dayjs.locale();
      dayjs.locale('en');
    });

    afterEach(() => {
      dayjs.locale(originalLocale);
    });

    it.each([
      ['fr_FR', '25 août 2026', 'D MMM YYYY', '2026-08-25'],
      ['fr_FR', '25 septembre 2026', 'D MMMM YYYY', '2026-09-25'],
      ['fr_BE', '25 août 2026', 'D MMM YYYY', '2026-08-25'],
    ])('parses %s text %s without changing the global locale', (locale, text, format, expected) => {
      const date = dayjsGenerateConfig.locale.parse(locale, text, [format]);

      expect(date?.format('YYYY-MM-DD')).toBe(expected);
      expect(date?.locale()).toBe('fr');
      expect(dayjs.locale()).toBe('en');
    });

    it('tries alternate formats with the requested locale', () => {
      const date = dayjsGenerateConfig.locale.parse('fr_FR', '25 août 2026', [
        'YYYY-MM-DD',
        'D MMM YYYY',
      ]);

      expect(date?.format('YYYY-MM-DD')).toBe('2026-08-25');
      expect(dayjs.locale()).toBe('en');
    });

    it('parses English text when the global locale is French', () => {
      dayjs.locale('fr');
      const date = dayjsGenerateConfig.locale.parse('en_US', '25 Aug 2026', ['D MMM YYYY']);

      expect(date?.format('YYYY-MM-DD')).toBe('2026-08-25');
      expect(date?.locale()).toBe('en');
      expect(dayjs.locale()).toBe('fr');
    });

    it('keeps the global-locale fallback when locale data is not registered', () => {
      const date = dayjsGenerateConfig.locale.parse('unregistered_LOCALE', '25 Aug 2026', [
        'D MMM YYYY',
      ]);

      expect(date?.format('YYYY-MM-DD')).toBe('2026-08-25');
      expect(date?.locale()).toBe('en');
      expect(dayjs.locale()).toBe('en');
    });

    it.each(['31 février 2026', '25 août 2026 extra'])(
      'keeps strict validation for localized input %s',
      (text) => {
        expect(dayjsGenerateConfig.locale.parse('fr_FR', text, ['D MMMM YYYY'])).toBeNull();
        expect(dayjs.locale()).toBe('en');
      },
    );
  });

  it('getFixedDate', () => {
    const timea = dayjsGenerateConfig.getFixedDate('2019-2-08');
    const timeb = dayjsGenerateConfig.getFixedDate('2019-02-08');
    expect(timea.isValid()).toBeTruthy();
    expect(timea.valueOf()).toEqual(timeb.valueOf());
  });

  it('parse', () => {
    const timea = dayjsGenerateConfig.locale.parse('en_US', '2022-11-23 13:5', [
      'YYYY-MM-DD HH:mm',
    ]);
    expect(timea).toEqual(null);

    const timeb = dayjsGenerateConfig.locale.parse('en_US', '2022-11-23 13:05', [
      'YYYY-MM-DD HH:mm',
    ]);
    const dateb = dayjsGenerateConfig.locale.format('en_US', timeb, 'YYYY-MM-DD HH:mm');
    expect(dateb).toEqual('2022-11-23 13:05');
  });

  it('should convert external dayjs instance via getUDayjs', () => {
    // Mock an external dayjs object that passes isDayjs() but fails instanceof check
    // This covers line 117: return dayjs(value.valueOf())
    const mockExternalDayjs = {
      $isDayjsObject: true,
      valueOf: () => new Date('2023-06-20T00:00:00').getTime(),
    };

    expect(dayjsGenerateConfig.getYear(mockExternalDayjs as any)).toEqual(2023);
    expect(dayjsGenerateConfig.getMonth(mockExternalDayjs as any)).toEqual(5);
    expect(dayjsGenerateConfig.getDate(mockExternalDayjs as any)).toEqual(20);
  });
});

describe('Generate:date-fns', () => {
  it('getWeekFirstDay', () => {
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('en_US')).toEqual(0);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('zh_CN')).toEqual(1);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('ar_EG')).toEqual(0);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('ar_MA')).toEqual(1);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('ar')).toEqual(6);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('ar')).toEqual(6);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('ko_KR')).toEqual(0);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('it_IT')).toEqual(1);
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('fr_FR')).toEqual(1);
  });

  it('falls back to enUS for unknown locale', () => {
    expect(dateFnsGenerateConfig.locale.getWeekFirstDay('rw_RW')).toEqual(
      dateFnsGenerateConfig.locale.getWeekFirstDay('en_US'),
    );
    expect(dateFnsGenerateConfig.locale.getShortWeekDays('rw_RW')).toEqual(
      dateFnsGenerateConfig.locale.getShortWeekDays('en_US'),
    );
  });

  it('prefers the configured date-fns default locale over enUS', () => {
    const originalOptions = getDefaultOptions();
    try {
      setDefaultOptions({ locale: fr });
      expect(dateFnsGenerateConfig.locale.getWeekFirstDay('rw_RW')).toEqual(
        dateFnsGenerateConfig.locale.getWeekFirstDay('fr_FR'),
      );
      expect(dateFnsGenerateConfig.locale.getShortMonths('rw_RW')).toEqual(
        dateFnsGenerateConfig.locale.getShortMonths('fr_FR'),
      );
    } finally {
      setDefaultOptions({ locale: originalOptions.locale });
    }
  });

  it('falls back to Sunday when custom default locale has no options', () => {
    const originalOptions = getDefaultOptions();
    try {
      setDefaultOptions({
        locale: { ...fr, options: undefined } as unknown as typeof fr,
      });
      expect(dateFnsGenerateConfig.locale.getWeekFirstDay('rw_RW')).toEqual(0);
    } finally {
      setDefaultOptions({
        locale: originalOptions.locale,
        weekStartsOn: originalOptions.weekStartsOn,
      });
    }
  });

  it('follows global weekStartsOn when locale has no options', () => {
    const originalOptions = getDefaultOptions();
    try {
      setDefaultOptions({
        locale: { ...fr, options: undefined } as unknown as typeof fr,
        weekStartsOn: 1,
      });
      expect(dateFnsGenerateConfig.locale.getWeekFirstDay('rw_RW')).toEqual(1);
    } finally {
      setDefaultOptions({
        locale: originalOptions.locale,
        weekStartsOn: originalOptions.weekStartsOn,
      });
    }
  });

  it('format and parse with AM/PM (uppercase A)', () => {
    const date = new Date(2000, 0, 1, 14, 30, 0);

    // Format with uppercase A (moment-style) should be normalized to date-fns `a`
    const formatted = dateFnsGenerateConfig.locale.format('en_US', date, 'YYYY-MM-DD hh:mm:ss A');
    expect(formatted).toEqual('2000-01-01 02:30:00 PM');

    // Parse with uppercase A should also work without throwing
    const parsed = dateFnsGenerateConfig.locale.parse('en_US', '2000-01-01 02:30:00 PM', [
      'YYYY-MM-DD hh:mm:ss A',
    ]);
    expect(dateFnsGenerateConfig.getHour(parsed)).toEqual(14);
    expect(dateFnsGenerateConfig.getMinute(parsed)).toEqual(30);
  });
});
