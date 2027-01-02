import { render } from '@testing-library/react';
import 'dayjs/locale/bn-bd';
import React from 'react';
import bnBD from '../src/locale/bn_BD';
import { DayPickerPanel } from './util/commonUtil';

describe('bn_BD locale', () => {
  it('labels the time columns in Bangla', () => {
    const { getAllByRole } = render(
      <DayPickerPanel
        picker="time"
        locale={bnBD}
        showTime={{
          showHour: true,
          showMinute: true,
          showSecond: true,
          showMillisecond: true,
          use12Hours: true,
        }}
      />,
    );

    const columns = getAllByRole('listbox');

    expect(columns.map((column) => column.getAttribute('aria-label'))).toEqual([
      'ঘণ্টা নির্বাচন করুন',
      'মিনিট নির্বাচন করুন',
      'সেকেন্ড নির্বাচন করুন',
      'মিলিসেকেন্ড নির্বাচন করুন',
      'সকাল/বিকাল নির্বাচন করুন',
    ]);

    // The label should use the same words as the options in the column
    const meridiems = Array.from(columns[4].querySelectorAll('li')).map((cell) => cell.textContent);
    expect(meridiems).toEqual(['সকাল', 'বিকাল']);
  });
});
