import { useSyncState } from '@rc-component/util';
import * as React from 'react';
import { fillIndex } from '../../utils/miscUtil';
import type useInvalidate from './useInvalidate';

/**
 * Used to control each fields invalidate status
 */
export default function useFieldsInvalidate<DateType extends object, ValueType extends DateType[]>(
  calendarValue: ValueType,
  isInvalidateDate: ReturnType<typeof useInvalidate<DateType>>,
  range = false,
) {
  const [getInputInvalidates, setFieldsInvalidates] = useSyncState<[boolean, boolean]>([
    false,
    false,
  ]);
  const fieldsInvalidates = getInputInvalidates();

  const onSelectorInvalid = (invalid: boolean, index: number) => {
    if (getInputInvalidates()[index] !== invalid) {
      setFieldsInvalidates((ori) => fillIndex(ori, index, invalid));
    }
  };

  /**
   * For the Selector Input to mark as `aria-invalid`
   */
  const submitInvalidates = React.useMemo(() => {
    return fieldsInvalidates.map((invalid, index) => {
      // If typing invalidate
      if (invalid) {
        return true;
      }

      const current = calendarValue[index];

      // Not check if all empty
      if (!current) {
        return false;
      }

      return isInvalidateDate(current, {
        activeIndex: index,
        from: range && index === 1 ? calendarValue[0] : undefined,
      });
    }) as [boolean, boolean];
  }, [calendarValue, fieldsInvalidates, isInvalidateDate, range]);

  return [submitInvalidates, onSelectorInvalid, getInputInvalidates] as const;
}
