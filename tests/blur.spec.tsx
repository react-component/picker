import { fireEvent, render } from '@testing-library/react';
import React from 'react';
import {
  closePicker,
  DayPicker,
  DayRangePicker,
  getDay,
  getMoment,
  openPicker,
  waitFakeTimer,
} from './util/commonUtil';

describe('Picker.ChangeOnBlur', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(getMoment('1990-09-03 00:00:00').valueOf());
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('clears the input error when blur restores a valid date', async () => {
    const { container } = render(<DayPicker defaultValue={getDay('2028-02-29')} />);
    const input = container.querySelector('input');

    openPicker(container);
    fireEvent.change(input, { target: { value: '2025-02-29' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');

    closePicker(container);
    await waitFakeTimer();
    expect(input).toHaveValue('2028-02-29');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(container.querySelector('.rc-picker')).not.toHaveClass('rc-picker-invalid');
  });

  it('preserves the input error with the invalid text on blur', async () => {
    const { container } = render(<DayPicker preserveInvalidOnBlur />);

    // Open
    openPicker(container);

    const inputEle = container.querySelector('input');
    fireEvent.change(inputEle, {
      target: {
        value: 'no valid',
      },
    });

    closePicker(container);
    await waitFakeTimer();
    expect(inputEle).toHaveValue('no valid');
    expect(inputEle).toHaveAttribute('aria-invalid', 'true');
  });

  it('clears only the range error whose preserved text is replaced', async () => {
    const { container, rerender } = render(
      <DayRangePicker preserveInvalidOnBlur value={[null, null]} />,
    );

    const startInputEle = container.querySelectorAll('input')[0];
    const endInputEle = container.querySelectorAll('input')[1];

    // Open
    openPicker(container);
    fireEvent.change(startInputEle, {
      target: {
        value: 'no valid 1',
      },
    });

    openPicker(container, 1);
    fireEvent.change(endInputEle, {
      target: {
        value: 'no valid 2',
      },
    });

    // Close
    closePicker(container, 1);
    await waitFakeTimer();
    expect(startInputEle).toHaveValue('no valid 1');
    expect(endInputEle).toHaveValue('no valid 2');
    expect(endInputEle).toHaveAttribute('aria-invalid', 'true');

    rerender(<DayRangePicker preserveInvalidOnBlur value={[null, getDay('2028-03-01')]} />);
    expect(startInputEle).toHaveValue('no valid 1');
    expect(startInputEle).toHaveAttribute('aria-invalid', 'true');
    expect(endInputEle).toHaveValue('2028-03-01');
    expect(endInputEle).toHaveAttribute('aria-invalid', 'false');
  });
});
