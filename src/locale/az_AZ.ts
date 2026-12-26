import { commonLocale } from './common';
import type { Locale } from '../interface';

const locale: Locale = {
  ...commonLocale,
  locale: 'az_AZ',
  today: 'Bu gün',
  now: 'İndi',
  backToToday: 'Bu günə qayıt',
  ok: 'Təsdiq',
  clear: 'Təmizlə',
  week: 'Həftə',
  month: 'Ay',
  year: 'İl',
  timeSelect: 'vaxtı seç',
  dateSelect: 'tarixi seç',
  weekSelect: 'Həftə seç',
  monthSelect: 'Ay seç',
  yearSelect: 'il seç',
  decadeSelect: 'Onillik seçin',
  previousMonth: 'Əvvəlki ay',
  nextMonth: 'Növbəti ay',
  previousYear: 'Əvvəlki il',
  nextYear: 'Növbəti il',
  previousDecade: 'Əvvəlki onillik',
  nextDecade: 'Növbəti onillik',
  previousCentury: 'Əvvəlki əsr',
  nextCentury: 'Növbəti əsr',
};

export default locale;
