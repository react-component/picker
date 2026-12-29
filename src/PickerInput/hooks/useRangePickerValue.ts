import { useControlledState, useLayoutEffect } from '@rc-component/util';
import * as React from 'react';
import type { GenerateConfig } from '../../generate';
import type { InternalMode, Locale, PanelMode } from '../../interface';
import { fillTime, isSame } from '../../utils/dateUtil';
import { fillIndex } from '../../utils/miscUtil';
import type { RangePickerProps } from '../RangePicker';

export function offsetPanelDate<DateType = any>(
  generateConfig: GenerateConfig<DateType>,
  picker: InternalMode,
  date: DateType,
  offset: number,
) {
  switch (picker) {
    case 'date':
    case 'week':
      return generateConfig.addMonth(date, offset);

    case 'month':
    case 'quarter':
      return generateConfig.addYear(date, offset);

    case 'year':
      return generateConfig.addYear(date, offset * 10);

    case 'decade':
      return generateConfig.addYear(date, offset * 100);

    default:
      return date;
  }
}

const EMPTY_LIST = [];

export default function useRangePickerValue<DateType extends object, ValueType extends DateType[]>(
  generateConfig: GenerateConfig<DateType>,
  locale: Locale,
  calendarValue: ValueType,
  modes: PanelMode[],
  open: boolean,
  preserveOnFieldChange: boolean,
  activeIndex: number,
  pickerMode: InternalMode,
  multiplePanel: boolean,
  defaultPickerValue?: ValueType | null,
  pickerValue?: ValueType | null,
  // This is legacy from origin logic.
  // We will take `showTime.defaultValue` as the part of `pickerValue`
  timeDefaultValue: ValueType = EMPTY_LIST as ValueType,
  onPickerValueChange?: RangePickerProps<DateType>['onPickerValueChange'],
  minDate?: DateType,
  maxDate?: DateType,
): [currentIndexPickerValue: DateType, setCurrentIndexPickerValue: (value: DateType) => void] {
  const isTimePicker = pickerMode === 'time';

  // ======================== Active ========================
  // `activeIndex` must be valid to avoid getting empty `pickerValue`
  const mergedActiveIndex = activeIndex || 0;
  const [startCalendarValue, endCalendarValue] = calendarValue;

  // ===================== Picker Value =====================
  const getDefaultPickerValue = (index: number) => {
    const date = defaultPickerValue?.[index] || calendarValue[index];
    if (date) {
      return date;
    }

    const now = generateConfig.getNow();
    return isTimePicker ? fillTime(generateConfig, now) : now;
  };

  // PickerValue state
  const [startPickerValue, setStartPickerValue] = useControlledState(
    () => getDefaultPickerValue(0),
    pickerValue && pickerValue[0],
  );

  const [endPickerValue, setEndPickerValue] = useControlledState(
    () => getDefaultPickerValue(1),
    pickerValue && pickerValue[1],
  );

  // A controlled null resets both panels. Keep partially specified ranges intact.
  const panelDates: [DateType, DateType] =
    pickerValue === null
      ? [getDefaultPickerValue(0), getDefaultPickerValue(1)]
      : [startPickerValue, endPickerValue];

  const setCurrentPickerValue = (
    nextPickerValue: DateType,
    source: 'reset' | 'panel' = 'panel',
  ) => {
    const updater = [setStartPickerValue, setEndPickerValue][mergedActiveIndex];
    updater(nextPickerValue);

    // Navigation moves the first visible panel, which can precede the end date.
    const previous = source === 'panel' ? current : panelDate;
    if (
      onPickerValueChange &&
      !isSame(generateConfig, locale, previous, nextPickerValue, pickerMode)
    ) {
      onPickerValueChange(fillIndex(panelDates, mergedActiveIndex, nextPickerValue), {
        source,
        range: mergedActiveIndex === 1 ? 'end' : 'start',
        mode: modes as any,
      });
    }
  };

  // ======================== Effect ========================
  // Check whether two dates belong to the same panel.
  // 判断两个日期是否属于同一个面板。
  const isSamePanel = (date1: DateType, date2: DateType) => {
    if (pickerMode === 'year') {
      return (
        Math.floor(generateConfig.getYear(date1) / 10) ===
        Math.floor(generateConfig.getYear(date2) / 10)
      );
    }

    const panelMode: PanelMode =
      pickerMode === 'month' || pickerMode === 'quarter' ? 'year' : 'month';
    return isSame(generateConfig, locale, date1, date2, panelMode);
  };

  // Keep both values in the two visible panels when possible. Otherwise put
  // the end value in the second panel.
  // 尽量在双面板内同时展示两个值；无法容纳时，将 end 值放在右侧面板。
  const getEndDatePickerValue = (startDate: DateType, endDate: DateType) => {
    if (!multiplePanel || !startDate) {
      return endDate;
    }

    const nextPanelDate = offsetPanelDate(generateConfig, pickerMode, startDate, 1);
    const endInPanels = isSamePanel(startDate, endDate) || isSamePanel(nextPanelDate, endDate);

    return endInPanels ? startDate : offsetPanelDate(generateConfig, pickerMode, endDate, -1);
  };

  const getCalendarDate = (index: number) => {
    if (index === 1 && endCalendarValue) {
      return getEndDatePickerValue(startCalendarValue, endCalendarValue);
    }
    const date = startCalendarValue || endCalendarValue;
    return date || (isTimePicker ? null : generateConfig.getNow());
  };

  const getBoundedDate = (date: DateType) => {
    const first = minDate && generateConfig.isAfter(minDate, date) ? minDate : date;
    const last = multiplePanel ? offsetPanelDate(generateConfig, pickerMode, first, 1) : first;
    if (maxDate && generateConfig.isAfter(last, maxDate)) {
      return multiplePanel ? offsetPanelDate(generateConfig, pickerMode, maxDate, -1) : maxDate;
    }
    return first;
  };

  const getVisibleDate = (index: number) =>
    [startPickerValue, endPickerValue][index] ??
    defaultPickerValue?.[index] ??
    (isTimePicker ? getDefaultPickerValue(index) : getBoundedDate(getCalendarDate(index)));

  const panelDate = panelDates[mergedActiveIndex];
  const current = getVisibleDate(mergedActiveIndex);
  const currentPickerValue = React.useMemo(() => {
    // Merge the `showTime.defaultValue` into `pickerValue`
    return isTimePicker
      ? current
      : fillTime(generateConfig, current, timeDefaultValue[mergedActiveIndex]);
  }, [isTimePicker, current, mergedActiveIndex, generateConfig, timeDefaultValue]);

  // >>> When switch field, reset the picker value as prev field picker value
  const prevActiveIndexRef = React.useRef<number>(null);
  useLayoutEffect(() => {
    if (open) {
      if (!defaultPickerValue?.[mergedActiveIndex]) {
        let nextPickerValue: DateType;

        /**
         * 1. If focus switches inside the open Picker, keep the current panels
         * 2. If current field has value, sync it to the panels
         *    - Start: use the start value
         *    - End: keep start when both values fit, otherwise put end on the second panel
         * 3. If current field has no value but another field has value, use another field value
         * 4. Else use now (not any `calendarValue` can ref)
         */

        if (
          preserveOnFieldChange &&
          prevActiveIndexRef.current !== null &&
          prevActiveIndexRef.current !== mergedActiveIndex
        ) {
          // If from another field, not jump picker value
          nextPickerValue = getVisibleDate(mergedActiveIndex ^ 1);
        } else {
          nextPickerValue = getCalendarDate(mergedActiveIndex);
        }

        if (nextPickerValue) {
          setCurrentPickerValue(getBoundedDate(nextPickerValue), 'reset');
        }
      }
    }
  }, [open, preserveOnFieldChange, mergedActiveIndex, calendarValue[mergedActiveIndex]]);

  // >>> Track previous field only during one continuous Picker focus session
  React.useEffect(() => {
    if (open && preserveOnFieldChange) {
      prevActiveIndexRef.current = mergedActiveIndex;
    } else {
      prevActiveIndexRef.current = null;
    }
  }, [open, preserveOnFieldChange, mergedActiveIndex]);

  // >>> defaultPickerValue: Resync to `defaultPickerValue` for each panel focused
  useLayoutEffect(() => {
    if (open && defaultPickerValue) {
      if (defaultPickerValue[mergedActiveIndex]) {
        setCurrentPickerValue(defaultPickerValue[mergedActiveIndex], 'reset');
      }
    }
  }, [open, mergedActiveIndex]);

  return [currentPickerValue, setCurrentPickerValue];
}
