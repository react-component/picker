import { commonLocale } from './common';
import type { Locale } from '../interface';

const locale: Locale = {
  ...commonLocale,
  locale: 'rw_RW',
  today: 'Uyu munsi',
  now: 'Ubu',
  backToToday: 'Garuka ku munsi wa none',
  ok: 'OK',
  clear: 'Siba',
  week: 'Icyumweru',
  month: 'Ukwezi',
  year: 'Umwaka',
  timeSelect: 'Hitamo igihe',
  dateSelect: 'Hitamo itariki',
  weekSelect: 'Hitamo icyumweru',
  monthSelect: 'Hitamo ukwezi',
  yearSelect: 'Hitamo umwaka',
  decadeSelect: 'Hitamo imyaka icumi',
  hourSelect: 'Hitamo isaha',
  minuteSelect: 'Hitamo umunota',
  secondSelect: 'Hitamo isegonda',
  millisecondSelect: 'Hitamo milisegonda',
  meridiemSelect: 'Hitamo igice cy\'umunsi',

  previousMonth: 'Ukwezi gushize',
  nextMonth: 'Ukwezi gutaha',
  previousYear: 'Umwaka ushize',
  nextYear: 'Umwaka utaha',
  previousDecade: 'Imyaka icumi ishize',
  nextDecade: 'Imyaka icumi itaha',
  previousCentury: 'Ikinyejana gishize',
  nextCentury: 'Ikinyejana gitaha',

  shortWeekDays: ['Cyu.', 'Mbe.', 'Kab.', 'Gtu.', 'Kan.', 'Gnu.', 'Gnd.'],
  shortMonths: [
    'Mut.',
    'Gas.',
    'Wer.',
    'Mat.',
    'Gic.',
    'Kam.',
    'Nya.',
    'Kan.',
    'Nze.',
    'Ukw.',
    'Ugu.',
    'Uku.',
  ],
};

export default locale;
