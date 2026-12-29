import { render } from '@testing-library/react';
import React from 'react';
import faIR from '../src/locale/fa_IR';
import { DayPickerPanel } from './util/commonUtil';

describe('fa_IR locale', () => {
  it('labels the time columns in Persian', () => {
    const { getByRole } = render(
      <DayPickerPanel
        picker="time"
        locale={faIR}
        showTime={{ showMillisecond: true, use12Hours: true }}
      />,
    );

    [
      'انتخاب ساعت',
      'انتخاب دقیقه',
      'انتخاب ثانیه',
      'انتخاب میلی‌ثانیه',
      'انتخاب قبل از ظهر یا بعد از ظهر',
    ].forEach((name) => {
      expect(getByRole('listbox', { name })).toBeTruthy();
    });
  });
});
