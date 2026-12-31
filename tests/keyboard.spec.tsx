import { act, createEvent, fireEvent, render } from '@testing-library/react';
import { resetWarned } from '@rc-component/util';
import React from 'react';
import {
  DateFnsSinglePicker,
  DayPicker,
  DayRangePicker,
  getDay,
  getMoment,
  isOpen,
  openPicker,
  selectCell,
  triggerBlur,
  triggerFocus,
  waitFakeTimer,
} from './util/commonUtil';

// TODO: New keyboard interactive
describe('Picker.Keyboard', () => {
  beforeEach(() => {
    resetWarned();
    document.body.innerHTML = '';
    jest.useFakeTimers().setSystemTime(getMoment('1990-09-03 00:00:00').valueOf());
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('type confirm', () => {
    const onChange = jest.fn();
    const onCalendarChange = jest.fn();
    const { container } = render(
      <DayPicker onCalendarChange={onCalendarChange} onChange={onChange} />,
    );

    const inputEle = container.querySelector('input');

    // Focus
    triggerFocus(inputEle);
    expect(isOpen()).toBeFalsy();

    // Key to open
    fireEvent.keyDown(inputEle, {
      key: 'Enter',
    });
    expect(isOpen()).toBeTruthy();

    // type date
    fireEvent.change(inputEle, {
      target: {
        value: '2000-03-03',
      },
    });
    expect(onCalendarChange).toHaveBeenCalledWith(expect.anything(), '2000-03-03', {});

    // Submit
    fireEvent.keyDown(inputEle, {
      key: 'Enter',
    });
    expect(onChange).toHaveBeenCalledWith(expect.anything(), '2000-03-03');
  });

  it('accepts masked input from Android IME keyboards', () => {
    const onChange = jest.fn();
    const { container } = render(
      <DayPicker
        format={{
          format: 'YYYYMMDD',
          type: 'mask',
        }}
        onChange={onChange}
      />,
    );
    const input = container.querySelector('input');

    triggerFocus(input);
    '20000303'.split('').forEach((key) => {
      fireEvent.keyDown(input, { key: 'Unidentified' });
      fireEvent.input(input, {
        target: { value: key },
        inputType: 'insertText',
        data: key,
      });
    });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onChange).toHaveBeenCalledWith(expect.anything(), '20000303');
  });

  it('accepts masked range input from Android IME keyboards', () => {
    const onChange = jest.fn();
    const { container } = render(
      <DayRangePicker
        format={{
          format: 'YYYYMMDD',
          type: 'mask',
        }}
        onChange={onChange}
      />,
    );
    const inputs = container.querySelectorAll('input');

    ['20000303', '20000305'].forEach((value, index) => {
      triggerFocus(inputs[index]);
      value.split('').forEach((key) => {
        fireEvent.keyDown(inputs[index], { key: 'Unidentified' });
        fireEvent.input(inputs[index], {
          target: { value: key },
          inputType: 'insertText',
          data: key,
        });
      });
      fireEvent.keyDown(inputs[index], { key: 'Enter' });
    });

    expect(onChange).toHaveBeenCalledWith(expect.anything(), ['20000303', '20000305']);
  });

  describe('masked Unidentified keydown', () => {
    const key = { key: 'Unidentified', keyCode: 229 };
    const digit = { target: { value: '7-03-03' }, inputType: 'insertText', data: '7' };

    const picker = (props: React.ComponentProps<typeof DayPicker> = {}) => (
      <DayPicker
        defaultValue={getDay('2024-03-03')}
        format={{ format: 'YYYY-MM-DD', type: 'mask' }}
        {...props}
      />
    );

    function renderPicker(props: React.ComponentProps<typeof DayPicker> = {}) {
      const { container, rerender } = render(picker(props));
      const input = container.querySelector('input');
      triggerFocus(input);
      return { input, rerender };
    }

    function insert(input: HTMLInputElement, data: string, inputType = 'insertText') {
      fireEvent.keyDown(input, key);
      fireEvent.input(input, { target: { value: data }, inputType, data });
    }

    function replaceSelection(input: HTMLInputElement, data: string) {
      input.setRangeText(data, input.selectionStart, input.selectionEnd, 'end');
      // Browsers emit input even when the selected text was replaced with itself.
      fireEvent.input(input, { inputType: 'insertText', data });
    }

    it.each([
      ['2024', '03', '07'],
      ['2026', '03', '09'],
      ['2024', '11', '15'],
      ['2025', '12', '31'],
    ])('advances once per replacement for %s-%s-%s', (year, month, day) => {
      const { input } = renderPicker();
      [year, month, day].forEach((data, index) => {
        fireEvent.keyDown(input, key);
        replaceSelection(input, data);
        fireEvent.select(input);
        expect([input.selectionStart, input.selectionEnd]).toEqual(index === 0 ? [5, 7] : [8, 10]);
      });
      expect(input).toHaveValue(`${year}-${month}-${day}`);
    });

    it('drops a delayed input when the controlled date changes', () => {
      const { input, rerender } = renderPicker({ value: getDay('2024-03-03') });
      fireEvent.keyDown(input, key);
      rerender(picker({ value: getDay('2031-04-05') }));
      expect(input).toHaveValue('2031-04-05');
      fireEvent.input(input, digit);
      expect(input).toHaveValue('2031-04-05');
    });

    it('keeps a delayed input across an unchanged date and selection', () => {
      const { input, rerender } = renderPicker({ value: getDay('2024-03-03') });
      fireEvent.keyDown(input, key);
      rerender(picker({ value: getDay('2024-03-03') }));
      fireEvent.select(input);
      fireEvent.keyUp(input, key);
      replaceSelection(input, '2024');
      expect([input.selectionStart, input.selectionEnd]).toEqual([5, 7]);
    });

    it('drops a delayed input when the selection moves to another cell', async () => {
      const { input } = renderPicker();
      fireEvent.keyDown(input, key);
      input.setSelectionRange(5, 7);
      fireEvent.select(input);
      await expectIgnoredInput(input);
    });

    it.each([
      ['select', 0, 0, '2024-03-03'],
      ['select', 5, 7, '2024-03-03'],
      ['select', 0, 4, '0009-03-03'],
      ['beforeinput', 5, 7, '2024-03-03'],
      ['beforeinput', 0, 4, '0009-03-03'],
    ] as const)('checks the selection on native %s at %i to %i', (type, start, end, expected) => {
      const { input } = renderPicker();
      fireEvent.keyDown(input, key);
      input.setSelectionRange(start, end);
      // A synchronous edit can reach beforeinput before the queued select event.
      input.dispatchEvent(new Event(type, { bubbles: true }));
      replaceSelection(input, '9');
      expect(input).toHaveValue(expected);
    });

    it('supports a custom input that only forwards onChange for edits', () => {
      const ChangeOnly = React.forwardRef<
        HTMLInputElement,
        React.InputHTMLAttributes<HTMLInputElement>
      >(({ onInput, ...props }, ref) => <input {...props} ref={ref} />);
      const { input } = renderPicker({ components: { input: ChangeOnly } });
      fireEvent.keyDown(input, key);
      replaceSelection(input, '2026');
      expect(input).toHaveValue('2026-03-03');
      fireEvent.keyDown(input, key);
      const change = createEvent.change(input, { target: { value: '2026-12-03' } });
      Object.defineProperty(change, 'data', { value: '12' });
      fireEvent(input, change);
      expect([input.selectionStart, input.selectionEnd]).toEqual([8, 10]);
      expect(input).toHaveValue('2026-12-03');
    });

    async function expectIgnoredInput(input: HTMLInputElement, init: InputEventInit = {}) {
      // Let the previous selection frame finish before watching for unwanted syncs.
      await waitFakeTimer(32);
      const select = jest.spyOn(input, 'setSelectionRange');
      fireEvent.input(input, { ...digit, ...init });
      expect(input).toHaveValue('2024-03-03');
      await waitFakeTimer(32);
      expect(select).not.toHaveBeenCalled();
      select.mockRestore();
    }

    it('respects a parent cancelling keydown as it bubbles', async () => {
      const { container } = render(
        <div onKeyDown={(event) => event.preventDefault()}>{picker()}</div>,
      );
      const input = container.querySelector('input');
      triggerFocus(input);
      expect(fireEvent.keyDown(input, key)).toBe(false);
      await expectIgnoredInput(input);
    });

    it('consumes a cancelled input only once', async () => {
      const { input } = renderPicker();
      fireEvent.keyDown(input, key);
      input.addEventListener('input', (event) => event.preventDefault(), { once: true });
      await expectIgnoredInput(input, { cancelable: true });
      fireEvent.input(input, digit);
      expect(input).toHaveValue('2024-03-03');
    });

    it('consumes the pending key when a custom input cancels only the native event', async () => {
      const forwarded = jest.fn();
      const CustomInput = React.forwardRef<
        HTMLInputElement,
        React.InputHTMLAttributes<HTMLInputElement>
      >((props, ref) => (
        <input
          {...props}
          ref={ref}
          onInput={(event) => {
            if (event.cancelable) {
              event.nativeEvent.preventDefault();
            }
            props.onInput(event);
            forwarded(event.defaultPrevented, event.nativeEvent.defaultPrevented);
          }}
        />
      ));
      const { input } = renderPicker({ components: { input: CustomInput } });
      fireEvent.keyDown(input, key);
      await expectIgnoredInput(input, { cancelable: true });
      expect(forwarded).toHaveBeenCalledWith(false, true);
      await expectIgnoredInput(input);
      expect(forwarded).toHaveBeenLastCalledWith(false, false);
    });

    it('ignores input without a pending key', async () => {
      await expectIgnoredInput(renderPicker().input);
    });

    it.each([true, false])(
      'ignores delayed and new IME input after blur (masked: %s)',
      async (masked) => {
        const { input, rerender } = renderPicker();
        fireEvent.keyDown(input, key);
        if (!masked) {
          rerender(picker({ format: 'YYYY-MM-DD' }));
        }
        triggerBlur(input);
        rerender(picker());
        await expectIgnoredInput(input);
        fireEvent.keyDown(input, key);
        await expectIgnoredInput(input);
      },
    );

    it.each([
      { inputReadOnly: true },
      { disabled: true },
      { format: 'YYYY-MM-DD' },
      { format: { format: 'YYYY-DD-MM', type: 'mask' as const } },
    ])('drops the pending key and partial year across %j and back', (props) => {
      const { input, rerender } = renderPicker();
      insert(input, '20');
      fireEvent.keyDown(input, key);
      rerender(picker(props));
      rerender(picker());
      fireEvent.input(input, digit);
      expect(input).toHaveValue('0020-03-03');
      insert(input, '2026');
      expect(input).toHaveValue('2026-03-03');
    });

    it('keeps partial digits and a delayed key across equivalent props', () => {
      const { input, rerender } = renderPicker();
      insert(input, '20');
      fireEvent.keyDown(input, key);
      fireEvent.keyUp(input, key);
      rerender(picker({ disabled: false, inputReadOnly: false }));
      const event = createEvent.input(input, { target: { value: '26' }, data: '26' });
      Object.defineProperty(event, 'inputType', { value: undefined });
      fireEvent(input, event);
      insert(input, '12', 'insertCompositionText');
      insert(input, '31');
      expect(input).toHaveValue('2026-12-31');
    });

    it.each([' ', '1e2', '0x10', '1a', 'Delete', '12345', '', null])(
      'rejects %j and restores the selection for deletion',
      async (data) => {
        const { input } = renderPicker();
        await waitFakeTimer(32);
        fireEvent.keyDown(input, key);
        fireEvent.input(input, { ...digit, data });
        await waitFakeTimer(32);
        expect(input).toHaveValue('2024-03-03');
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 4]);
        fireEvent.keyDown(input, key);
        fireEvent.input(input, { target: { value: '-03-03' }, inputType: 'deleteContentBackward' });
        expect(input).toHaveValue('YYYY-03-03');
      },
    );

    it('rejects overflow without losing partial digits or spilling into the next cell', () => {
      const { input } = renderPicker();
      insert(input, '20');
      insert(input, '261', 'insertCompositionText');
      expect(input).toHaveValue('0020-03-03');
      insert(input, '26');
      insert(input, '123');
      expect(input).toHaveValue('2026-03-03');
      insert(input, '12');
      expect(input).toHaveValue('2026-12-03');
    });

    it.each([
      [0, 4, '20', '0020-03-03', '2026-03-03'],
      [6, 6, '12', '0020-12-03', '0020-12-26'],
      [9, 9, '12', '0020-03-12', '0020-03-26'],
    ] as const)('starts fresh after selecting %i to %i', (start, end, data, first, second) => {
      const { input } = renderPicker();
      insert(input, '20');
      fireEvent.mouseDown(input);
      input.setSelectionRange(start, end);
      fireEvent.mouseUp(input);
      insert(input, data);
      expect(input).toHaveValue(first);
      insert(input, '26');
      expect(input).toHaveValue(second);
    });

    it('starts a fresh cell after pasting a complete date', () => {
      const { input } = renderPicker();
      insert(input, '20');
      fireEvent.paste(input, { clipboardData: { getData: () => '2031-04-05' } });
      expect(input).toHaveValue('2031-04-05');
      insert(input, '2026');
      expect(input).toHaveValue('2026-04-05');
    });

    it('respects preventDefault on keydown', () => {
      const { input } = renderPicker({ onKeyDown: (event) => event.preventDefault() });
      expect(fireEvent.keyDown(input, key)).toBe(false);
      fireEvent.input(input, digit);
      expect(input).toHaveValue('2024-03-03');
    });

    it.each(['ctrlKey', 'metaKey', 'altKey'])('ignores shortcuts with %s', (modifier) => {
      const { input } = renderPicker();
      fireEvent.keyDown(input, { ...key, [modifier]: true });
      fireEvent.input(input, digit);
      expect(input).toHaveValue('2024-03-03');
    });

    it.each(['inputReadOnly', 'disabled'])('ignores input with %s', async (prop) => {
      const { input } = renderPicker({ [prop]: true });
      fireEvent.keyDown(input, key);
      await expectIgnoredInput(input);
    });

    it.each([
      ['readOnly', 'keydown'],
      ['disabled', 'keydown'],
      ['readOnly', 'input'],
      ['disabled', 'input'],
    ] as const)('ignores native input when the DOM input is %s during %s', async (prop, phase) => {
      const { input } = renderPicker();
      input[prop] = phase === 'keydown';
      fireEvent.keyDown(input, key);
      input[prop] = phase === 'input';
      await expectIgnoredInput(input);

      input[prop] = false;
      fireEvent.input(input, digit);
      expect(input).toHaveValue('2024-03-03');
    });

    it.each(['focus', 'mouseDown', 'mouseUp', 'paste'] as const)(
      'clears pending input on %s',
      (action) => {
        const { input } = renderPicker();
        fireEvent.keyDown(input, key);
        if (action === 'paste') {
          fireEvent.paste(input, { clipboardData: { getData: () => '7' } });
        } else {
          fireEvent[action](input);
        }
        fireEvent.input(input, digit);
        expect(input).toHaveValue('2024-03-03');
      },
    );

    it.each(['insertFromPaste', 'insertFromDrop', 'deleteWordBackward'])(
      'discards pending input on %s',
      async (inputType) => {
        const { input } = renderPicker();
        fireEvent.keyDown(input, key);
        await expectIgnoredInput(input, { inputType });
        fireEvent.input(input, digit);
        expect(input).toHaveValue('2024-03-03');
      },
    );

    it.each(['deleteContentBackward', 'deleteContentForward'])(
      'accepts %s after keyup',
      (inputType) => {
        const { input } = renderPicker();
        fireEvent.keyDown(input, key);
        fireEvent.keyUp(input, key);
        fireEvent.input(input, { target: { value: '-03-03' }, inputType });
        expect(input).toHaveValue('YYYY-03-03');
      },
    );

    it.each(['insertText', 'insertCompositionText', ''])(
      'accepts delayed input after keyup only once (inputType: "%s")',
      (inputType) => {
        const { input } = renderPicker();
        fireEvent.keyDown(input, key);
        fireEvent.keyUp(input, key);
        fireEvent.input(input, { ...digit, inputType });
        expect(input).toHaveValue('0007-03-03');
        fireEvent.input(input, digit);
        expect(input).toHaveValue('0007-03-03');
      },
    );
  });

  // Coverage case: replace these tests if a clearer interaction can cover the
  // same behavior. / 覆盖率用例：若有更清晰的交互覆盖相同行为，可直接替换。
  it('should submit typed value on Tab without trapping focus', () => {
    const onChange = jest.fn();
    const { container, getByRole } = render(
      <>
        <DayPicker onChange={onChange} />
        <button type="button">Outside</button>
      </>,
    );
    const input = container.querySelector('input');
    const outsideButton = getByRole('button', { name: 'Outside' });

    // Tab weakly submits the typed value, while the browser remains free to
    // move focus outside. / Tab 弱提交输入值，同时不阻止浏览器将焦点移到外部。
    triggerFocus(input);
    fireEvent.change(input, {
      target: {
        value: '2000-03-03',
      },
    });
    fireEvent.keyDown(input, {
      key: 'Tab',
    });
    triggerFocus(outsideButton);

    expect(onChange).toHaveBeenCalledWith(expect.anything(), '2000-03-03');
    expect(outsideButton).toHaveFocus();
  });

  it('should keep temporary value when focus moves to popup', () => {
    const onChange = jest.fn();
    const { container } = render(<DayPicker showTime needConfirm onChange={onChange} />);
    const input = container.querySelector('input');

    // Moving focus into the popup is still inside the same Picker interaction.
    // 焦点进入 popup 仍属于同一次 Picker 交互，不应清理未确认值。
    openPicker(container);
    selectCell(5);
    const temporaryValue = input.value;
    const popup = document.querySelector<HTMLElement>('.rc-picker-panel-container');
    triggerFocus(popup);

    expect(document.activeElement).toBe(popup);
    expect(input).toHaveValue(temporaryValue);
    expect(onChange).not.toHaveBeenCalled();
    expect(isOpen()).toBeTruthy();

    // Returning focus to the input is also an internal focus transition.
    // 焦点回到 input 同样属于 Picker 内部切换。
    triggerFocus(input);
    expect(document.activeElement).toBe(input);
    expect(input).toHaveValue(temporaryValue);
    expect(onChange).not.toHaveBeenCalled();
    expect(isOpen()).toBeTruthy();
  });

  it('warning for legacy preventDefault', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <DayPicker
        onKeyDown={(e, preventDefault) => {
          preventDefault();
        }}
      />,
    );

    fireEvent.keyDown(container.querySelector('input'), {
      key: 'Escape',
    });

    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: `preventDefault` callback is deprecated. Please call `event.preventDefault` directly.',
    );
  });

  describe('esc to close popup', () => {
    it('should work', () => {
      const { container } = render(<DayPicker />);

      openPicker(container);
      fireEvent.keyDown(container.querySelector('input'), {
        key: 'Escape',
      });

      act(() => {
        jest.runAllTimers();
      });

      expect(isOpen()).toBeFalsy();
    });

    // Coverage case: replace this test if a clearer interaction can cover the
    // same behavior. / 覆盖率用例：若有更清晰的交互覆盖相同行为，可直接替换。
    it('should reset unconfirmed RangePicker value', () => {
      const onChange = jest.fn();
      const { container } = render(<DayRangePicker showTime onChange={onChange} />);
      const startInput = container.querySelectorAll<HTMLInputElement>('input')[0];

      // Esc cancels the whole RangePicker interaction instead of submitting
      // its temporary value. / Esc 撤销整轮 RangePicker 交互，不提交临时值。
      openPicker(container);
      selectCell(5);
      expect(startInput).not.toHaveValue('');

      fireEvent.keyDown(startInput, {
        key: 'Escape',
      });
      act(() => {
        jest.runAllTimers();
      });

      expect(startInput).toHaveValue('');
      expect(onChange).not.toHaveBeenCalled();
      expect(isOpen()).toBeFalsy();
    });

    it('preventDefault should work', () => {
      const { container } = render(<DayPicker onKeyDown={(e) => e.preventDefault()} />);

      openPicker(container);
      fireEvent.keyDown(container.querySelector('input'), {
        key: 'Escape',
      });
      expect(isOpen()).toBeTruthy();
    });
  });

  describe('typing date with date-fns', () => {
    it('should not parse date if not matching format', () => {
      const { container } = render(<DateFnsSinglePicker format="dd/MM/YYYY" />);
      const input = container.querySelector('input');

      fireEvent.change(input, {
        target: {
          // Typing date partially. Picker should not try to parse it as a valid date
          value: '01/01/20',
        },
      });

      expect(input.value).toEqual('01/01/20');
    });
  });
});
