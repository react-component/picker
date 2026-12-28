import { commonLocale } from './common';
import type { Locale } from '../interface';

const locale: Locale = {
  ...commonLocale,
  locale: 'ar_EG',
  today: 'اليوم',
  now: 'الآن',
  backToToday: 'العودة إلى اليوم',
  ok: 'تأكيد',
  clear: 'مسح',
  week: 'الأسبوع',
  month: 'الشهر',
  year: 'السنة',
  timeSelect: 'اختيار الوقت',
  dateSelect: 'اختيار التاريخ',
  weekSelect: 'اختر أسبوعًا',
  monthSelect: 'اختيار الشهر',
  yearSelect: 'اختيار السنة',
  decadeSelect: 'اختيار العقد',
  hourSelect: 'اختر ساعة',
  minuteSelect: 'اختر دقيقة',
  secondSelect: 'اختر ثانية',
  millisecondSelect: 'اختر الملّي ثانية',
  meridiemSelect: 'اختر صباحًا أو مساءً',
  previousMonth: 'الشهر السابق',
  nextMonth: 'الشهر التالي',
  previousYear: 'العام السابق',
  nextYear: 'العام التالي',
  previousDecade: 'العقد السابق',
  nextDecade: 'العقد التالي',
  previousCentury: 'القرن السابق',
  nextCentury: 'القرن التالي',
};

export default locale;
