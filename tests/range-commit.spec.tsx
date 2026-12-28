import { fireEvent, render } from '@testing-library/react';
import dayjs from 'dayjs';
import { resetWarned } from '@rc-component/util';
import React from 'react';
import { closePicker, DayRangePicker, getDay, openPicker, waitFakeTimer } from './util/commonUtil';

jest.mock('@rc-component/util/lib/Dom/isVisible', () => {
  return () => true;
});

// Typing into one field of a filled range and leaving the picker must commit the range
describe('Picker.Range typed edit of one field', () => {
  beforeEach(() => {
    resetWarned();
    jest.useFakeTimers().setSystemTime(getDay('1990-09-03 00:00:00').valueOf());
    dayjs.locale('zh-cn');
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  const renderFilled = () => {
    const onChange = jest.fn();
    const { container } = render(
      <DayRangePicker
        defaultValue={[getDay('2000-01-01'), getDay('2000-01-05')]}
        onChange={onChange}
      />,
    );
    return { container, onChange };
  };

  const type = (container: HTMLElement, index: number, value: string) => {
    fireEvent.change(container.querySelectorAll('input')[index], { target: { value } });
  };

  it('commits a typed end date on blur', () => {
    const { container, onChange } = renderFilled();

    openPicker(container, 1);
    type(container, 1, '2000-01-09');
    closePicker(container, 1);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['2000-01-01', '2000-01-09']);
  });

  it('commits a typed start date on blur', () => {
    const { container, onChange } = renderFilled();

    openPicker(container, 0);
    type(container, 0, '1999-12-28');
    closePicker(container, 0);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['1999-12-28', '2000-01-05']);
  });

  it('Enter still moves to the other field, and leaving then commits', async () => {
    const { container, onChange } = renderFilled();

    openPicker(container, 1);
    type(container, 1, '2000-01-09');
    fireEvent.keyDown(container.querySelectorAll('input')[1], { key: 'Enter', code: 'Enter' });
    await waitFakeTimer();

    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelectorAll('input')[0]).toHaveFocus();

    closePicker(container, 0);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['2000-01-01', '2000-01-09']);
  });

  it('allowEmpty: a typed start on an empty end commits on blur', () => {
    const onChange = jest.fn();
    const { container } = render(
      <DayRangePicker
        allowEmpty={[false, true]}
        defaultValue={[getDay('2000-01-01'), null]}
        onChange={onChange}
      />,
    );

    openPicker(container, 0);
    type(container, 0, '2000-01-03');
    closePicker(container, 0);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['2000-01-03', '']);
  });

  it('a typed date rejected by disabledDate reverts on blur', () => {
    const onChange = jest.fn();
    const { container } = render(
      <DayRangePicker
        defaultValue={[getDay('2000-01-01'), getDay('2000-01-05')]}
        disabledDate={(date, { from }) => !!from && Math.abs(date.diff(from, 'day')) > 7}
        onChange={onChange}
      />,
    );

    openPicker(container, 1);
    type(container, 1, '2000-01-20');
    closePicker(container, 1);

    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelectorAll('input')[1].value).toBe('2000-01-05');

    // The next edit still commits
    openPicker(container, 1);
    type(container, 1, '2000-01-07');
    closePicker(container, 1);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['2000-01-01', '2000-01-07']);
  });

  it('order={false} commits a typed end before the start as typed', () => {
    const onChange = jest.fn();
    const { container } = render(
      <DayRangePicker
        order={false}
        defaultValue={[getDay('2000-01-05'), getDay('2000-01-09')]}
        onChange={onChange}
      />,
    );

    openPicker(container, 1);
    type(container, 1, '2000-01-01');
    closePicker(container, 1);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['2000-01-05', '2000-01-01']);
  });

  it('a typed start on an empty end that is required does not commit', () => {
    const onChange = jest.fn();
    const { container } = render(<DayRangePicker onChange={onChange} />);

    openPicker(container, 0);
    type(container, 0, '2000-01-03');
    closePicker(container, 0);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('Escape still discards a typed date', () => {
    const { container, onChange } = renderFilled();

    openPicker(container, 1);
    type(container, 1, '2000-01-09');
    fireEvent.keyDown(container.querySelectorAll('input')[1], { key: 'Escape', code: 'Escape' });
    closePicker(container, 1);

    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelectorAll('input')[1].value).toBe('2000-01-05');
  });
});
